function formatFps(value) {
  return Number(value).toFixed(1);
}

function formatDegrees(value) {
  return `${Number(value).toFixed(2)}°`;
}

function formatOffset(value) {
  const numeric = Number(value);
  return `${numeric > 0 ? '+' : ''}${numeric} ms`;
}

const METRICS = [
  { key: 'fps', label: 'FPS', format: formatFps, unit: 'fps', tone: 'cyan' },
  { key: 'verticalRecoilDeg', label: 'Vertical recoil', format: formatDegrees, unit: 'deg', tone: 'amber' },
  { key: 'syncOffsetMs', label: 'Sync offset', format: formatOffset, unit: '', tone: 'cyan' },
];

function MarqueeContent({ caseDate, timelineNote, ariaHidden = false }) {
  return (
    <div className="hud-marquee-group" aria-hidden={ariaHidden || undefined}>
      <span className="hud-marquee-item">
        <strong>Case date</strong>
        {caseDate}
      </span>
      <span className="hud-marquee-sep" aria-hidden="true">
        /
      </span>
      <span className="hud-marquee-item">
        <strong>Telemetry</strong>
        {timelineNote}
      </span>
      <span className="hud-marquee-sep" aria-hidden="true">
        /
      </span>
    </div>
  );
}

export default function RecoilTelemetryHud({ telemetry, timelineNote, caseDate }) {
  return (
    <>
      <div className="telemetry-hud" role="group" aria-label="Recoil telemetry">
        {METRICS.map((metric) => (
          <div className="hud-metric" key={metric.key} data-tone={metric.tone}>
            <span className="hud-metric-label">{metric.label}</span>
            <span className="hud-metric-value">
              {metric.format(telemetry?.[metric.key] ?? 0)}
              {metric.unit && <span className="hud-metric-unit">{metric.unit}</span>}
            </span>
          </div>
        ))}
      </div>

      <div className="hud-marquee">
        <div className="hud-marquee-track">
          <MarqueeContent caseDate={caseDate} timelineNote={timelineNote} />
          <MarqueeContent caseDate={caseDate} timelineNote={timelineNote} ariaHidden />
        </div>
      </div>
    </>
  );
}
