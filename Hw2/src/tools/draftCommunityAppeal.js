import { draftCommunityAppealZod, DRAFT_APPEAL_INPUT_SCHEMA } from '../schemas/webMcpSchemas.js';
import { inspectUntrustedText } from '../utils/sanitize.js';

/**
 * Factory for the mutating draftCommunityAppeal WebMCP tool.
 * Strict validation → injection defense → HITL consent → commit.
 */
export function createDraftCommunityAppealTool({ getClient, onCommitDraft, onAuditLog }) {
  const tool = {
    name: 'draftCommunityAppeal',
    description:
      'Draft and commit a community appeal after strict validation, injection defense, and explicit human approval (HITL).',
    inputSchema: DRAFT_APPEAL_INPUT_SCHEMA,
    annotations: { readOnlyHint: false },
    readOnlyHint: false,

    async execute(rawInput) {
      // 1. Strict Zod validation (rejects unknown keys via .strict())
      const parsedResult = draftCommunityAppealZod.safeParse(rawInput);
      if (!parsedResult.success) {
        const error = new Error('Invalid input for draftCommunityAppeal');
        error.name = 'WebMcpValidationError';
        error.code = 'INVALID_INPUT';
        error.tool = 'draftCommunityAppeal';
        error.issues = parsedResult.error.flatten();
        throw error;
      }

      const parsed = parsedResult.data;

      // 2. Sanitize subject & summary; detect prompt-injection patterns
      const subjectCheck = inspectUntrustedText(parsed.subject);
      const summaryCheck = inspectUntrustedText(parsed.summary);

      if (subjectCheck.flagged || summaryCheck.flagged) {
        const matched = [...subjectCheck.matchedPatterns, ...summaryCheck.matchedPatterns];
        onAuditLog({
          type: 'draftCommunityAppeal',
          status: 'blocked',
          reason: 'prompt-injection',
          matchedPatterns: matched,
          timestamp: new Date().toISOString(),
        });
        throw new Error('Rejected: suspicious prompt-injection content detected');
      }

      const safeSubject = subjectCheck.sanitized;
      const safeSummary = summaryCheck.sanitized;

      // 3. Human-in-the-Loop Consent Gate (Zero Silent Mutations)
      const client = getClient?.();
      if (!client || typeof client.requestUserInteraction !== 'function') {
        onAuditLog({
          type: 'draftCommunityAppeal',
          status: 'blocked',
          reason: 'consent-gate-unavailable',
          timestamp: new Date().toISOString(),
        });
        throw new Error('Consent gate unavailable: mutation blocked');
      }

      const approved = await client.requestUserInteraction({
        type: 'confirm',
        title: 'Approve Community Appeal Draft',
        prompt: `Commit appeal draft for ${parsed.playerTag} (${parsed.clipId}): "${safeSubject}"?`,
        payloadPreview: {
          playerTag: parsed.playerTag,
          clipId: parsed.clipId,
          subject: safeSubject,
          evidenceRefs: parsed.evidenceRefs,
        },
      });

      if (!approved) {
        onAuditLog({
          type: 'draftCommunityAppeal',
          status: 'denied',
          reason: 'human-rejected',
          payloadPreview: { playerTag: parsed.playerTag, clipId: parsed.clipId, subject: safeSubject, evidenceRefs: parsed.evidenceRefs },
          timestamp: new Date().toISOString(),
        });
        throw new Error('Action canceled by human reviewer');
      }

      // 4. Commit after explicit approval
      const committedDraft = {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        playerTag: parsed.playerTag,
        clipId: parsed.clipId,
        subject: safeSubject,
        summary: safeSummary,
        evidenceRefs: parsed.evidenceRefs,
        committedAt: new Date().toISOString(),
      };

      onCommitDraft(committedDraft);

      onAuditLog({
        type: 'draftCommunityAppeal',
        status: 'committed',
        draft: committedDraft,
        timestamp: new Date().toISOString(),
      });

      return { status: 'committed', draft: committedDraft };
    },
  };

  return tool;
}
