/**
 * Reels API service — Exercise 1.1 & 1.2
 *
 * Clean, dependency-free Fetch API client for the Reels v2 endpoints.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/**
 * Fallback reels so the UI can render a preview state with a clear offline
 * banner when the local backend is unreachable during frontend-only testing.
 */
export const FALLBACK_REELS = [
  {
    _id: 'fallback-001',
    title: 'Morning city timelapse',
    author: 'Nguyen Van A',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    audioTrack: 'Lo-fi Chill',
    caption: 'Early morning skyline over the river.',
    endorsements: 0,
  },
  {
    _id: 'fallback-002',
    title: 'Coffee roasting close-up',
    author: 'Tran Thi B',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    audioTrack: 'Cafe Ambience',
    caption: 'Freshly roasted beans, slow motion.',
    endorsements: 0,
  },
  {
    _id: 'fallback-003',
    title: 'Skate park tricks',
    author: 'Le Van C',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    audioTrack: 'Urban Beat',
    caption: 'Weekend session at the downtown skate park.',
    endorsements: 0,
  },
];

/**
 * Fetch all reels from the backend with AbortSignal support.
 *
 * @param {Object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<Array>} Parsed JSON array of reels.
 * @throws {Error} If the response is not ok.
 */
export async function fetchReels({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/v2/reels`, { signal });

  if (!response.ok) {
    throw new Error(
      `fetchReels failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Endorse a reel by atomically incrementing its endorsements.
 *
 * @param {string} reelId
 * @returns {Promise<Object>} The updated reel document from the server.
 * @throws {Error} If the response is not ok.
 */
export async function endorseReel(reelId) {
  const response = await fetch(
    `${API_BASE_URL}/api/v2/reels/${reelId}/endorse`,
    { method: 'PATCH' }
  );

  if (!response.ok) {
    throw new Error(
      `endorseReel failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}
