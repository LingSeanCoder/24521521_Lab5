import { useEffect, useRef, useState } from 'react';

import RecoilTelemetryHud from './RecoilTelemetryHud.jsx';
import { endorseReel } from '../services/reelsApi.js';

function CheckIcon() {
  return (
    <svg
      className="reel-action-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg
      className="reel-action-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function SpeakerIcon({ muted }) {
  return (
    <svg
      className="reel-action-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4Z" />
      {muted ? (
        <>
          <path d="m16 9 5 6" />
          <path d="m21 9-5 6" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export default function TelemetryReelCard({ reel, voterHash, isEndorsed, isOffline = false, onEndorse }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [justEndorsed, setJustEndorsed] = useState(false);
  const [endorsementCount, setEndorsementCount] = useState(reel.endorsements ?? 0);
  const [feedback, setFeedback] = useState(null);

  const hasEndorsed = Boolean(isEndorsed) || justEndorsed;
  const statusMessage =
    feedback?.message ??
    (isOffline ? 'Offline archive — start the API to sign this exhibit.' : '');
  const statusTone = feedback?.tone ?? (isOffline ? 'warn' : 'info');

  // One observer per card: play at 75% visibility, pause offscreen, always disconnect.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            videoRef.current?.play().catch(() => {});
          } else {
            videoRef.current?.pause();
          }
        });
      },
      { threshold: 0.75 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  async function handleEndorse() {
    if (hasEndorsed || isPending || isOffline || !voterHash) return;

    setIsPending(true);
    setFeedback({ tone: 'info', message: 'Recording signature…' });

    try {
      const updated = await endorseReel(reel._id, voterHash);
      setEndorsementCount(updated.endorsements);
      setJustEndorsed(true);
      onEndorse?.(reel._id);
      setFeedback({
        tone: 'success',
        message: `Signature stored — ${updated.endorsements} endorsements on this exhibit.`,
      });
    } catch (error) {
      if (error?.status === 409) {
        setJustEndorsed(true);
        onEndorse?.(reel._id);
        setFeedback({
          tone: 'warn',
          message: 'Already signed — duplicate blocked by E11000 (HTTP 409).',
        });
      } else {
        setFeedback({ tone: 'error', message: error?.message ?? 'Endorsement failed.' });
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <article
      className="reel-card"
      aria-roledescription="reel"
      aria-label={`${reel.playerTag} — ${reel.title}`}
    >
      <div className="reel-fallback" aria-hidden="true">
        <span className="reel-fallback-tag">H4TV · POV evidence</span>
        <span className="reel-fallback-line">
          {reel.playerTag} / {reel.tournamentStage}
        </span>
      </div>

      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label={`Evidence clip: ${reel.title}`}
      />

      <div className="reel-scrim" aria-hidden="true" />

      <div className="reel-overlay">
        <div className="reel-eyebrow">
          <span className="player-badge">{reel.playerTag}</span>
          <span className="stage-badge">{reel.tournamentStage}</span>
        </div>

        <h2 className="reel-title">{reel.title}</h2>

        <RecoilTelemetryHud
          telemetry={reel.telemetry}
          timelineNote={reel.timelineNote}
          caseDate={reel.caseDate}
        />

        <div className="reel-actions">
          <button
            type="button"
            className="reel-action-btn reel-action-btn--primary"
            onClick={handleEndorse}
            disabled={hasEndorsed || isPending || isOffline}
            data-endorsed={hasEndorsed}
            aria-label={
              hasEndorsed
                ? `Endorsed, ${endorsementCount} endorsements on this exhibit`
                : isOffline
                  ? 'Endorsement unavailable while the API is offline'
                  : `Endorse this evidence clip, currently ${endorsementCount} endorsements`
            }
          >
            {hasEndorsed ? <CheckIcon /> : <PenIcon />}
            {hasEndorsed ? 'Endorsed' : isPending ? 'Signing…' : 'Endorse'}
            <span className="endorse-count">{endorsementCount}</span>
          </button>

          <button
            type="button"
            className="reel-action-btn"
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute this evidence clip' : 'Mute this evidence clip'}
            onClick={() => setIsMuted((current) => !current)}
          >
            <SpeakerIcon muted={isMuted} />
            {isMuted ? 'Unmute' : 'Mute'}
          </button>
        </div>

        <p className="reel-status" data-tone={statusTone} role="status">
          {statusMessage}
        </p>
      </div>
    </article>
  );
}
