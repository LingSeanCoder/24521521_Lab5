import { useEffect, useState } from 'react';

import FilterBar from './FilterBar.jsx';
import TelemetryReelCard from './TelemetryReelCard.jsx';
import { FALLBACK_REELS } from '../data/fallbackReels.js';
import { fetchReels, getOrCreateVoterHash } from '../services/reelsApi.js';

const ENDORSED_STORAGE_KEY = 'h4tv_endorsed_reels';

function readEndorsedIds() {
  try {
    const raw = localStorage.getItem(ENDORSED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const STATUS_LABEL = {
  loading: 'Connecting',
  live: 'API live',
  offline: 'Offline mode',
};

export default function TelemetryReelsFeed() {
  const [reels, setReels] = useState([]);
  const [connection, setConnection] = useState('loading');
  const [playerTag, setPlayerTag] = useState('All');
  const [tournamentStage, setTournamentStage] = useState('All');
  const [voterHash, setVoterHash] = useState('');
  const [endorsedIds, setEndorsedIds] = useState(readEndorsedIds);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    fetchReels({ signal: controller.signal })
      .then((data) => {
        if (!isActive) return;
        setReels(Array.isArray(data) && data.length > 0 ? data : FALLBACK_REELS);
        setConnection(Array.isArray(data) && data.length > 0 ? 'live' : 'offline');
      })
      .catch((error) => {
        if (!isActive || error?.name === 'AbortError') return;
        setReels(FALLBACK_REELS);
        setConnection('offline');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [reloadKey]);

  useEffect(() => {
    let isActive = true;

    getOrCreateVoterHash().then((hash) => {
      if (isActive) setVoterHash(hash);
    });

    return () => {
      isActive = false;
    };
  }, []);

  // Zero-effect derived filtering: a pure function of state, evaluated during render.
  const visibleReels = reels.filter(
    (reel) =>
      (playerTag === 'All' || reel.playerTag === playerTag) &&
      (tournamentStage === 'All' || reel.tournamentStage === tournamentStage),
  );

  function handleEndorse(reelId) {
    setEndorsedIds((current) => {
      if (current.includes(reelId)) return current;
      const next = [...current, reelId];
      try {
        localStorage.setItem(ENDORSED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage can be unavailable in private mode; the session still works.
      }
      return next;
    });
  }

  function resetFilters() {
    setPlayerTag('All');
    setTournamentStage('All');
  }

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            H4
          </span>
          <span className="brand-text">
            <span className="brand-title">#JusticeForHimassTanVuu</span>
            <span className="brand-sub">Telemetry reels · UIT S3T Lab 5</span>
          </span>
        </div>

        <span className="header-spacer" />

        <span className="header-case">
          Case <strong>2026-09-23</strong>
        </span>

        <span className="status-pill" data-mode={connection} role="status">
          <span className="status-dot" aria-hidden="true" />
          {STATUS_LABEL[connection]}
        </span>
      </header>

      <div className="feed-stage">
        <main className="reels-feed" aria-label="Evidence reels feed">
          {connection === 'loading' && reels.length === 0 && (
            <div className="feed-state" role="status">
              <span className="feed-spinner" aria-hidden="true" />
              <p className="feed-state-title">Loading exhibits…</p>
              <p className="feed-state-copy">
                Fetching the Sept 23, 2026 telemetry archive from the API.
              </p>
            </div>
          )}

          {connection !== 'loading' && visibleReels.length === 0 && (
            <div className="feed-state">
              <p className="feed-state-title">No exhibits match these filters</p>
              <p className="feed-state-copy">
                This combination has no clip in the archive. Clear the filters to see all six exhibits.
              </p>
              <button type="button" className="feed-state-btn" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          )}

          {visibleReels.map((reel) => (
            <TelemetryReelCard
              key={reel._id}
              reel={reel}
              voterHash={voterHash}
              isEndorsed={endorsedIds.includes(reel._id)}
              isOffline={connection === 'offline'}
              onEndorse={handleEndorse}
            />
          ))}
        </main>

        <FilterBar
          playerTag={playerTag}
          tournamentStage={tournamentStage}
          onPlayerTagChange={setPlayerTag}
          onTournamentStageChange={setTournamentStage}
          visibleCount={visibleReels.length}
          totalCount={reels.length}
          isOffline={connection === 'offline'}
        />
      </div>
    </>
  );
}
