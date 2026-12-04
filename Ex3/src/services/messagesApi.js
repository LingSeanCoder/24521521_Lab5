/**
 * Messages API client — Exercise 2.1 & 2.2
 *
 * Token-authenticated client for the realtime chat endpoints. Every request
 * carries `Authorization: Bearer <Firebase ID token>`; the server derives the
 * sender identity from the verified token.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/**
 * Fetch recent messages for a room.
 *
 * @param {string} roomId
 * @param {string} idToken Firebase ID token
 * @param {Object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<Array>} Parsed JSON array of messages.
 * @throws {Error} If the response is not ok.
 */
export async function fetchRoomMessages(roomId, idToken, { signal } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/api/v2/messages/${encodeURIComponent(roomId)}`,
    {
      headers: { Authorization: `Bearer ${idToken}` },
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      `fetchRoomMessages failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Send a message to a room as the authenticated user.
 *
 * @param {{ roomId: string, text: string }} payload
 * @param {string} idToken Firebase ID token
 * @returns {Promise<Object>} The created message document.
 * @throws {Error} If the response is not ok.
 */
export async function sendRoomMessage({ roomId, text }, idToken) {
  const response = await fetch(`${API_BASE_URL}/api/v2/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ roomId, text }),
  });

  if (!response.ok) {
    throw new Error(
      `sendRoomMessage failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}
