import { Router } from 'express';
import { ALLOWED_ROOMS } from '../models/Message.js';

const router = Router();

/**
 * GET /api/v2/rooms
 * Returns structured metadata for both allowed rooms.
 */
router.get('/', (_req, res) => {
  const rooms = [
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
  res.json(rooms);
});

export default router;
