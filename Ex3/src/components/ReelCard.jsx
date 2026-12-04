/**
 * ReelCard — Exercise 1.1
 *
 * Vertical reel card with IntersectionObserver auto-play lifecycle.
 * Zero third-party UI dependencies (no react-ticker, no MUI v4).
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export function ReelCard({ reel, onEndorse, isEndorsing }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  /**
   * Auto-Play Lifecycle: IntersectionObserver with threshold 0.75.
   * Play when ≥75% visible, pause when offscreen. Disconnect on unmount.
   */
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isPaused) {
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [isPaused]);

  const handleTogglePlay = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (!next) {
        videoRef.current?.play().catch(() => {});
      } else {
        videoRef.current?.pause();
      }
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const handleEndorse = useCallback(() => {
    onEndorse(reel._id);
  }, [onEndorse, reel._id]);

  return (
    <article ref={containerRef} className="reel-card">
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        loop
        playsInline
        muted={isMuted}
        preload="metadata"
        onClick={handleTogglePlay}
      />

      <nav className="reel-actions">
        <button
          type="button"
          className="reel-action-btn"
          aria-label={`Endorse (${reel.endorsements})`}
          disabled={isEndorsing}
          onClick={handleEndorse}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              className="endorse-fill"
              fill="currentColor"
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            />
          </svg>
          <span className="endorse-count">{reel.endorsements}</span>
        </button>

        <button
          type="button"
          className="reel-action-btn"
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          onClick={handleToggleMute}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z" />
          </svg>
          <span className="mute-label">{isMuted ? 'Muted' : 'Sound'}</span>
        </button>
      </nav>

      <div className="reel-overlay-meta">
        <p className="reel-author">{reel.author}</p>
        <p className="reel-caption">{reel.caption}</p>
        <div className="reel-marquee">
          <div className="reel-marquee-track">
            {reel.audioTrack} • {reel.caption}
          </div>
        </div>
      </div>
    </article>
  );
}
