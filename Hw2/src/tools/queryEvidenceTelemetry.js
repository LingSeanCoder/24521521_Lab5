import { queryEvidenceTelemetryZod, QUERY_TELEMETRY_INPUT_SCHEMA } from '../schemas/webMcpSchemas.js';

/**
 * Factory for the read-only queryEvidenceTelemetry WebMCP tool.
 * Returns fps stability, vertical weapon recoil, and desync telemetry metrics.
 */
export function createQueryEvidenceTelemetryTool({ getTelemetryRecords }) {
  const tool = {
    name: 'queryEvidenceTelemetry',
    description:
      'Query evidence telemetry metrics (fps stability, vertical weapon recoil, desync offset) filtered by player and tournament stage.',
    inputSchema: QUERY_TELEMETRY_INPUT_SCHEMA,
    annotations: { readOnlyHint: true },
    readOnlyHint: true,

    execute(rawInput) {
      const parsed = queryEvidenceTelemetryZod.safeParse(rawInput);
      if (!parsed.success) {
        const error = new Error('Invalid input for queryEvidenceTelemetry');
        error.name = 'WebMcpValidationError';
        error.code = 'INVALID_INPUT';
        error.tool = 'queryEvidenceTelemetry';
        error.issues = parsed.error.flatten();
        throw error;
      }

      const { playerTag, stage } = parsed.data;
      const records = getTelemetryRecords();

      let filtered = records;
      if (playerTag !== 'All') filtered = filtered.filter((r) => r.playerTag === playerTag);
      if (stage) filtered = filtered.filter((r) => r.stage === stage);

      const metrics = filtered.map((r) => ({
        clipId: r.clipId,
        playerTag: r.playerTag,
        stage: r.stage,
        fpsStability: r.fpsStability,
        verticalWeaponRecoilDeg: r.verticalWeaponRecoilDeg,
        desyncOffsetMs: r.desyncOffsetMs,
        weapon: r.weapon,
        verifiedSource: r.verifiedSource,
      }));

      return {
        query: { playerTag, stage: stage ?? null },
        totalMatches: metrics.length,
        metrics,
        generatedAt: new Date().toISOString(),
      };
    },
  };

  return tool;
}
