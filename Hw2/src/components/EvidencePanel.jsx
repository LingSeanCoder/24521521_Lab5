import { useState, useMemo } from 'react';
import { EVIDENCE_TELEMETRY, BAN_TIMELINE_RECORDS } from '../data/evidenceData.js';

/**
 * Evidence workspace: render-time player filter + telemetry table + ban timeline comparison.
 * Pure derived filtering — no useEffect, no mirrored state.
 */
export default function EvidencePanel() {
  const [playerFilter, setPlayerFilter] = useState('All');

  const filteredTelemetry = useMemo(() => {
    if (playerFilter === 'All') return EVIDENCE_TELEMETRY;
    return EVIDENCE_TELEMETRY.filter((r) => r.playerTag === playerFilter);
  }, [playerFilter]);

  const filteredTimeline = useMemo(() => {
    if (playerFilter === 'All') return BAN_TIMELINE_RECORDS;
    return BAN_TIMELINE_RECORDS.filter((r) => r.playerTag === playerFilter);
  }, [playerFilter]);

  const filterOptions = ['All', 'Himass', 'TanVuu'];

  return (
    <section className="panel" aria-labelledby="evidence-title">
      <header className="panel-header">
        <h2 id="evidence-title" className="panel-title">Evidence Workbench</h2>
        <div className="evidence-filters" role="group" aria-label="Filter evidence by player">
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              className="filter-btn"
              aria-pressed={playerFilter === opt}
              onClick={() => setPlayerFilter(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      </header>
      <div className="panel-body">
        {/* Telemetry Table */}
        <table className="evidence-table" role="table">
          <caption className="sr-only">Telemetry metrics for {playerFilter === 'All' ? 'all players' : playerFilter}</caption>
          <thead>
            <tr>
              <th scope="col">Clip ID</th>
              <th scope="col">Player</th>
              <th scope="col">Stage</th>
              <th scope="col">Weapon</th>
              <th scope="col" className="metric">FPS Avg</th>
              <th scope="col" className="metric">FPS Min</th>
              <th scope="col" className="metric">Drop Frames</th>
              <th scope="col" className="metric">Recoil (°)</th>
              <th scope="col" className="metric">Desync (ms)</th>
            </tr>
          </thead>
          <tbody>
            {filteredTelemetry.map((r) => (
              <tr key={r.clipId}>
                <td><code>{r.clipId}</code></td>
                <td>{r.playerTag}</td>
                <td>{r.stage}</td>
                <td>{r.weapon}</td>
                <td className="metric">{r.fpsStability.avg.toFixed(1)}</td>
                <td className="metric">{r.fpsStability.min}</td>
                <td className="metric">{r.fpsStability.dropFrames}</td>
                <td className="metric">{r.verticalWeaponRecoilDeg.toFixed(2)}</td>
                <td className="metric">{r.desyncOffsetMs >= 0 ? '+' : ''}{r.desyncOffsetMs}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Ban Timeline Comparison */}
        <div className="timeline-compare-card" role="region" aria-label="Ban timeline comparison">
          <div className="timeline-compare-header">
            <span>Ban Timeline Comparison — Official vs Handcam POV</span>
            <span>{filteredTimeline.length} record(s)</span>
          </div>
          {filteredTimeline.map((r) => (
            <div key={r.clipId} className="timeline-compare-row">
              <div className="timeline-col">
                <span className="timeline-col-label">Clip</span>
                <span className="timeline-col-value"><code>{r.clipId}</code></span>
              </div>
              <div className="timeline-col">
                <span className="timeline-col-label">Official Log</span>
                <span className="timeline-col-value">{new Date(r.official.timestampMs).toISOString()}</span>
              </div>
              <div className="timeline-col">
                <span className="timeline-col-label">Handcam POV</span>
                <span className="timeline-col-value">{new Date(r.handcam.timestampMs).toISOString()}</span>
              </div>
              <div className="timeline-col" style={{gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderTop: '1px solid var(--border-subtle)', marginTop: '4px', paddingTop: '8px'}}>
                <div className="timeline-col">
                  <span className="timeline-col-label">Delta (ms)</span>
                  <span className="timeline-col-value delta">{r.deltaMs >= 0 ? '+' : ''}{r.deltaMs}</span>
                </div>
                <div className="timeline-col">
                  <span className="timeline-col-label">Alignment</span>
                  <span className={`timeline-col-value status ${r.alignmentStatus}`}>{r.alignmentStatus}</span>
                </div>
                <div className="timeline-col">
                  <span className="timeline-col-label">Note</span>
                  <span className="timeline-col-value">{r.note}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
