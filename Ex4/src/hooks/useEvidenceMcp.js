/**
 * useEvidenceMcp — Exercise 3.1
 *
 * Registers the read-only `searchEvidenceClips` tool on navigator.modelContext.
 * The latest clips array is held in a ref so the registration effect can use an
 * empty dependency array (no unnecessary re-registration) without stale data.
 */

import { useEffect, useRef } from 'react';

import { queryClips } from '../tools/queryClips';

/**
 * @param {Array<Object>} clips Latest clip dataset.
 */
export function useEvidenceMcp(clips) {
  const clipsRef = useRef(clips);

  // Keep the ref current without re-running the registration effect.
  clipsRef.current = clips;

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;

    navigator.modelContext.registerTool({
      name: 'searchEvidenceClips',
      description: 'Query FPS telemetry and handcam clips by player',
      parameters: {
        type: 'object',
        properties: {
          player: { type: 'string' },
        },
      },
      readOnlyHint: true,
      execute: async ({ player }) => queryClips(player, clipsRef.current),
    });

    return () => navigator.modelContext.unregisterTool('searchEvidenceClips');
  }, []);
}
