/**
 * Dual-room metadata — strictly scoped to these two rooms.
 * Zero hardcoded credentials or tokens.
 */
export const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu • Evidence Verification',
  },
  {
    id: 'hhnky-tactical',
    name: 'Hen Ho Nhung Khong Yeu',
    subtitle: 'Khiem & Huong Giang • Tactical Room',
  },
];

export const DEFAULT_ROOM_ID = 'appeal-hub';

/**
 * Get room metadata by ID.
 */
export function getRoomById(roomId) {
  return ROOMS.find((r) => r.id === roomId) || ROOMS[0];
}
