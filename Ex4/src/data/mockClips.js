/**
 * Static dataset — Exercise 0.1 & 0.2
 *
 * 16 realistic evidence/reel clips. With pageSize = 6 this naturally spans
 * 3 pages: 6 + 6 + 4 items.
 *
 * Every object has:
 *   - _id:       unique string key (stable for React list keys)
 *   - title:     human-readable clip title
 *   - category:  'reels' | 'evidence'
 *   - duration:  MM:SS string
 *   - timestamp: ISO 8601 UTC string
 *   - status:    review pipeline status
 */

/**
 * @typedef {Object} Clip
 * @property {string} _id        Unique identifier.
 * @property {string} title      Display title.
 * @property {'reels' | 'evidence'} category
 * @property {string} duration   Playback length (MM:SS).
 * @property {string} timestamp  Capture time (ISO 8601 UTC).
 * @property {string} status     Review status.
 */

/** Mock clip dataset (16 items → 3 pages at pageSize 6). */
export const MOCK_CLIPS = [
  {
    _id: 'clip-001',
    title: 'Lobby entry — camera A',
    category: 'evidence',
    duration: '02:14',
    timestamp: '2026-10-28T08:12:05Z',
    status: 'reviewed',
  },
  {
    _id: 'clip-002',
    title: 'Morning highlight reel',
    category: 'reels',
    duration: '00:58',
    timestamp: '2026-10-28T09:03:12Z',
    status: 'published',
  },
  {
    _id: 'clip-003',
    title: 'Side corridor pan',
    category: 'evidence',
    duration: '01:47',
    timestamp: '2026-10-28T10:15:33Z',
    status: 'pending',
  },
  {
    _id: 'clip-004',
    title: 'Weekend recap reel',
    category: 'reels',
    duration: '01:12',
    timestamp: '2026-10-29T14:22:19Z',
    status: 'published',
  },
  {
    _id: 'clip-005',
    title: 'Loading dock — camera B',
    category: 'evidence',
    duration: '03:02',
    timestamp: '2026-10-29T16:40:07Z',
    status: 'flagged',
  },
  {
    _id: 'clip-006',
    title: 'Team standup snippet',
    category: 'reels',
    duration: '00:41',
    timestamp: '2026-10-30T08:55:44Z',
    status: 'published',
  },
  {
    _id: 'clip-007',
    title: 'Stairwell sweep — camera C',
    category: 'evidence',
    duration: '02:38',
    timestamp: '2026-10-30T11:08:21Z',
    status: 'pending',
  },
  {
    _id: 'clip-008',
    title: 'Product demo cutdown',
    category: 'reels',
    duration: '00:53',
    timestamp: '2026-10-30T13:30:10Z',
    status: 'published',
  },
  {
    _id: 'clip-009',
    title: 'Server room access log',
    category: 'evidence',
    duration: '01:56',
    timestamp: '2026-10-31T07:19:52Z',
    status: 'reviewed',
  },
  {
    _id: 'clip-010',
    title: 'Office tour highlights',
    category: 'reels',
    duration: '01:05',
    timestamp: '2026-10-31T09:44:37Z',
    status: 'published',
  },
  {
    _id: 'clip-011',
    title: 'Exit stairwell — camera A',
    category: 'evidence',
    duration: '02:21',
    timestamp: '2026-11-01T10:15:00Z',
    status: 'pending',
  },
  {
    _id: 'clip-012',
    title: 'Client visit montage',
    category: 'reels',
    duration: '00:49',
    timestamp: '2026-11-01T12:02:18Z',
    status: 'published',
  },
  {
    _id: 'clip-013',
    title: 'Parking gate — camera D',
    category: 'evidence',
    duration: '01:39',
    timestamp: '2026-11-02T06:50:03Z',
    status: 'flagged',
  },
  {
    _id: 'clip-014',
    title: 'Training session excerpt',
    category: 'reels',
    duration: '01:17',
    timestamp: '2026-11-02T09:33:55Z',
    status: 'published',
  },
  {
    _id: 'clip-015',
    title: 'Reception desk — camera B',
    category: 'evidence',
    duration: '02:03',
    timestamp: '2026-11-03T08:41:11Z',
    status: 'reviewed',
  },
  {
    _id: 'clip-016',
    title: 'End-of-week wrap reel',
    category: 'reels',
    duration: '00:44',
    timestamp: '2026-11-03T15:17:26Z',
    status: 'published',
  },
];
