import { compareBanTimelineZod, COMPARE_TIMELINE_INPUT_SCHEMA } from '../schemas/webMcpSchemas.js';

/**
 * Factory for the read-only compareBanTimeline WebMCP tool.
 * Compares official server ban log timestamps against 60fps handcam POV proof timestamps.
 */
export function createCompareBanTimelineTool({ getTimelineRecords }) {
  const tool = {
    name: 'compareBanTimeline',
    description:
      'Compare official server ban log timestamps against 60fps handcam POV proof timestamps. Computes deltaMs and alignment status.',
    inputSchema: COMPARE_TIMELINE_INPUT_SCHEMA,
    annotations: { readOnlyHint: true },
    readOnlyHint: true,

    execute(rawInput) {
      const parsed = compareBanTimelineZod.safeParse(rawInput);
      if (!parsed.success) {
        const error = new Error('Invalid input for compareBanTimeline');
        error.name = 'WebMcpValidationError';
        error.code = 'INVALID_INPUT';
        error.tool = 'compareBanTimeline';
        error.issues = parsed.error.flatten();
        throw error;
      }

      const { playerTag, clipId } = parsed.data;
      const records = getTimelineRecords();

      let filtered = records.filter((r) => r.playerTag === playerTag);
      if (clipId) filtered = filtered.filter((r) => r.clipId === clipId);

      const comparisons = filtered.map((r) => {
        const deltaMs = r.official.timestampMs - r.handcam.timestampMs;
        let alignmentStatus;
        if (Math.abs(deltaMs) <= 17) alignmentStatus = 'aligned';           // ≤ 1 frame at 60fps (16.67ms)
        else if (Math.abs(deltaMs) <= 34) alignmentStatus = 'offset-detected'; // ≤ 2 frames
        else alignmentStatus = 'desynced';

        return {
          clipId: r.clipId,
          official: { timestampMs: r.official.timestampMs, source: r.official.source },
          handcam: { timestampMs: r.handcam.timestampMs, source: r.handcam.source },
          deltaMs,
          alignmentStatus,
          note: r.note,
        };
      });

      const summary = comparisons.reduce(
        (acc, c) => {
          acc[c.alignmentStatus] = (acc[c.alignmentStatus] || 0) + 1;
          return acc;
        },
        { aligned: 0, 'offset-detected': 0, desynced: 0 }
      );

      return {
        query: { playerTag, clipId: clipId ?? null },
        totalMatches: comparisons.length,
        summary,
        comparisons,
        generatedAt: new Date().toISOString(),
      };
    },
  };

  return tool;
}
