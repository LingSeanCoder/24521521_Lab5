const PLAYER_OPTIONS = ['All', 'Himass', 'TanVuu'];
const STAGE_OPTIONS = ['All', 'Group Stage', 'Playoffs', 'Grand Finals'];

function FilterRow({ label, groupLabel, options, activeValue, onChange }) {
  return (
    <div className="filter-row" role="group" aria-label={groupLabel}>
      <span className="filter-row-label" aria-hidden="true">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className="filter-chip"
          aria-pressed={activeValue === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function FilterBar({
  playerTag,
  tournamentStage,
  onPlayerTagChange,
  onTournamentStageChange,
  visibleCount,
  totalCount,
  isOffline,
}) {
  return (
    <div className="filter-bar">
      <FilterRow
        label="Player"
        groupLabel="Filter evidence reels by player tag"
        options={PLAYER_OPTIONS}
        activeValue={playerTag}
        onChange={onPlayerTagChange}
      />
      <FilterRow
        label="Stage"
        groupLabel="Filter evidence reels by tournament stage"
        options={STAGE_OPTIONS}
        activeValue={tournamentStage}
        onChange={onTournamentStageChange}
      />
      <p className="filter-summary" role="status">
        Showing {visibleCount} of {totalCount} exhibits · Sept 23, 2026
      </p>
      {isOffline && (
        <p className="filter-banner" role="status">
          Offline — replaying the local Sept 23, 2026 archive
        </p>
      )}
    </div>
  );
}
