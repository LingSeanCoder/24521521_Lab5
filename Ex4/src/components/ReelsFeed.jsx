/**
 * ReelsFeed — Exercise 1.1 & 1.2
 *
 * Vertical reels feed with IntersectionObserver auto-play (in ReelCard),
 * Fetch API integration, atomic endorse synchronization, and offline fallback.
 */

import { useCallback, useEffect, useState } from 'react';

import { endorseReel, fetchReels, FALLBACK_REELS } from '../services/reelsApi';
import { ReelCard } from './ReelCard';

export function ReelsFeed() {
  const [reels, setReels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [endorsingIds, setEndorsingIds] = useState(new Set());

  useEffect(() => {
    const controller = new AbortController();

    fetchReels({ signal: controller.signal })
      .then((data) => {
        setReels(data);
        setIsOffline(false);
      })
      .catch((err) => {
        console.warn('[ReelsFeed] Backend unreachable, using fallback:', err.message);
        setReels(FALLBACK_REELS);
        setIsOffline(true);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  /**
   * Endorse: call API, replace matching reel with the authoritative server
   * response so UI stays synchronized with the atomic $inc value.
   * In offline fallback mode, increment locally.
   */
  const handleEndorse = useCallback(
    async (reelId) => {
      setEndorsingIds((prev) => new Set([...prev, reelId]));

      try {
        if (isOffline) {
          setReels((current) =>
            current.map((r) =>
              r._id === reelId
                ? { ...r, endorsements: (r.endorsements || 0) + 1 }
                : r
            )
          );
          return;
        }

        const updated = await endorseReel(reelId);
        setReels((current) =>
          current.map((r) => (r._id === updated._id ? updated : r))
        );
      } catch (err) {
        console.error('[ReelsFeed] Endorse failed:', err.message);
      } finally {
        setEndorsingIds((prev) => {
          const next = new Set(prev);
          next.delete(reelId);
          return next;
        });
      }
    },
    [isOffline]
  );

  if (isLoading) {
    return (
      <section className="reels-feed" aria-label="Short video reels">
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading reels…
        </div>
      </section>
    );
  }

  return (
    <section className="reels-feed" aria-label="Short video reels">
      {isOffline && (
        <div
          style={{
            padding: '0.5rem 1rem',
            background: 'color-mix(in srgb, var(--accent) 15%, transparent)',
            color: 'var(--accent)',
            fontSize: '0.85rem',
            textAlign: 'center',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          Backend offline — showing preview fallback data.
        </div>
      )}
      {reels.map((reel) => (
        <ReelCard
          key={reel._id}
          reel={reel}
          onEndorse={handleEndorse}
          isEndorsing={endorsingIds.has(reel._id)}
        />
      ))}
    </section>
  );
}
