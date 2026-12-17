import { z } from 'zod';

// Shared enums and regex
const PLAYER_TAGS = ['Himass', 'TanVuu', 'All'];
const PLAYER_TAGS_MUTATING = ['Himass', 'TanVuu'];
const STAGES = ['Group Stage', 'Playoffs', 'Grand Finals'];
const CLIP_ID_REGEX = /^clip-[a-z0-9-]+$/;

// ============================================================================
// Strict Zod runtime schemas (used in tool execute())
// ============================================================================

export const queryEvidenceTelemetryZod = z
  .object({
    playerTag: z.enum(PLAYER_TAGS).default('All'),
    stage: z.enum(STAGES).optional(),
  })
  .strict();

export const compareBanTimelineZod = z
  .object({
    playerTag: z.enum(PLAYER_TAGS_MUTATING),
    clipId: z.string().regex(CLIP_ID_REGEX).optional(),
  })
  .strict();

export const draftCommunityAppealZod = z
  .object({
    playerTag: z.enum(PLAYER_TAGS_MUTATING),
    clipId: z.string().regex(CLIP_ID_REGEX),
    subject: z.string().min(5).max(120),
    summary: z.string().min(15).max(800),
    evidenceRefs: z.array(z.string().regex(CLIP_ID_REGEX)).min(1).max(5),
  })
  .strict();

// ============================================================================
// W3C WebMCP JSON Schema objects (used as tool.inputSchema)
// additionalProperties: false ensures unknown keys are rejected at contract level.
// ============================================================================

export const QUERY_TELEMETRY_INPUT_SCHEMA = {
  type: 'object',
  properties: {
    playerTag: { type: 'string', enum: PLAYER_TAGS, default: 'All' },
    stage: { type: 'string', enum: STAGES },
  },
  required: [],
  additionalProperties: false,
};

export const COMPARE_TIMELINE_INPUT_SCHEMA = {
  type: 'object',
  properties: {
    playerTag: { type: 'string', enum: PLAYER_TAGS_MUTATING },
    clipId: { type: 'string', pattern: '^clip-[a-z0-9-]+$' },
  },
  required: ['playerTag'],
  additionalProperties: false,
};

export const DRAFT_APPEAL_INPUT_SCHEMA = {
  type: 'object',
  properties: {
    playerTag: { type: 'string', enum: PLAYER_TAGS_MUTATING },
    clipId: { type: 'string', pattern: '^clip-[a-z0-9-]+$' },
    subject: { type: 'string', minLength: 5, maxLength: 120 },
    summary: { type: 'string', minLength: 15, maxLength: 800 },
    evidenceRefs: {
      type: 'array',
      items: { type: 'string', pattern: '^clip-[a-z0-9-]+$' },
      minItems: 1,
      maxItems: 5,
    },
  },
  required: ['playerTag', 'clipId', 'subject', 'summary', 'evidenceRefs'],
  additionalProperties: false,
};
