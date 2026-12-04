/**
 * queryClips — Exercise 3.1
 *
 * Pure, read-only tool logic backing the `searchEvidenceClips` WebMCP tool.
 * Performs a case-insensitive match against title, author/player, and category,
 * and never mutates the source array.
 */

import { MOCK_CLIPS } from '../data/mockClips';

/**
 * Search clips by player / author / title / category.
 *
 * @param {string} player Search term.
 * @param {Array<Object>} [clipsSource=MOCK_CLIPS] Read-only clip source.
 * @returns {Promise<{ query: string, totalMatches: number, clips: Array<Object> }>}
 */
export async function queryClips(player, clipsSource = MOCK_CLIPS) {
  const needle = String(player ?? '').trim().toLowerCase();
  const source = Array.isArray(clipsSource) ? clipsSource : [];

  if (!needle) {
    return { query: player, totalMatches: 0, clips: [] };
  }

  const clips = source.filter((clip) => {
    if (!clip || typeof clip !== 'object') return false;

    return [clip.title, clip.author, clip.player, clip.category]
      .filter((value) => typeof value === 'string')
      .some((value) => value.toLowerCase().includes(needle));
  });

  return {
    query: player,
    totalMatches: clips.length,
    clips,
  };
}
