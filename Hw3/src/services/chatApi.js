/**
 * Bearer-token Fetch API client for chat endpoints.
 * All requests include Authorization: Bearer <idToken>.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

/**
 * Custom error class for API responses with status code.
 */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Fetch room message history (last 100).
 * @param {string} roomId - 'appeal-hub' or 'hhnky-tactical'
 * @param {string} idToken - Firebase ID token
 * @param {AbortSignal} [signal] - Optional abort signal
 * @returns {Promise<Array>} Array of message objects
 */
export async function fetchRoomMessages(roomId, idToken, { signal } = {}) {
  const url = `${API_BASE_URL}/api/v2/messages/${encodeURIComponent(roomId)}`;

  const response = await fetch(url, {
    signal,
    headers: {
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(error.error || `Failed to fetch messages (${response.status})`, response.status);
  }

  return response.json();
}

/**
 * Send a new message to a room.
 * @param {Object} params
 * @param {string} params.roomId - 'appeal-hub' or 'hhnky-tactical'
 * @param {string} params.text - Message text (max 2000 chars)
 * @param {string} [params.evidenceRef] - Optional evidence reference (max 120 chars)
 * @param {string} idToken - Firebase ID token
 * @returns {Promise<Object>} Created message object
 */
export async function sendRoomMessage({ roomId, text, evidenceRef }, idToken) {
  const url = `${API_BASE_URL}/api/v2/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ roomId, text, evidenceRef }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ApiError(error.error || `Failed to send message (${response.status})`, response.status);
  }

  return response.json();
}
