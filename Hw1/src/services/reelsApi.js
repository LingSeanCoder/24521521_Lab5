export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(
  /\/+$/,
  '',
);

const VOTER_HASH_KEY = 'h4tv_voter_hash';

export class ApiError extends Error {
  constructor(message, { status = 0, code = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function sha256Hex(value) {
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(value),
    );
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // crypto.subtle needs a secure context; keep a stable id on plain-http LAN hosts.
  return `v1-${value.replace(/[^a-z0-9]/gi, '').slice(0, 40)}`;
}

function randomSeed() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Deterministic per-browser voter identity: a random seed hashed with SHA-256
 * and persisted, so reloading cannot create a second vote for the same reel.
 */
export async function getOrCreateVoterHash() {
  try {
    const stored = localStorage.getItem(VOTER_HASH_KEY);
    if (stored) return stored;

    const hash = await sha256Hex(randomSeed());
    localStorage.setItem(VOTER_HASH_KEY, hash);
    return hash;
  } catch {
    // Private mode / storage disabled: still return a usable hash for this session.
    return sha256Hex(randomSeed());
  }
}

function toNetworkError(error) {
  if (error?.name === 'AbortError') return error;
  return new ApiError(`Cannot reach the reels API at ${API_BASE_URL}`, {
    status: 0,
    code: 'NETWORK',
  });
}

export async function fetchReels({ playerTag, tournamentStage, signal } = {}) {
  const params = new URLSearchParams();
  if (playerTag && playerTag !== 'All') params.set('playerTag', playerTag);
  if (tournamentStage && tournamentStage !== 'All') params.set('tournamentStage', tournamentStage);

  const query = params.toString();
  const url = `${API_BASE_URL}/api/v2/reels${query ? `?${query}` : ''}`;

  let response;
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    throw toNetworkError(error);
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new ApiError(payload.error || `Reels request failed (${response.status})`, {
      status: response.status,
      code: payload.code ?? null,
    });
  }

  return response.json();
}

export async function endorseReel(reelId, voterHash, { signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v2/reels/${encodeURIComponent(reelId)}/endorse`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-voter-hash': voterHash,
      },
      body: JSON.stringify({ voterHash }),
      signal,
    });
  } catch (error) {
    throw toNetworkError(error);
  }

  if (response.status === 409) {
    throw new ApiError('Duplicate endorsement detected', { status: 409, code: 'E11000' });
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new ApiError(payload.error || `Endorsement failed (${response.status})`, {
      status: response.status,
      code: payload.code ?? null,
    });
  }

  return response.json();
}
