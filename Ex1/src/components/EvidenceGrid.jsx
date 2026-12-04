/**
 * EvidenceGrid — Exercise 0.2
 *
 * Zero-Effect Pagination & Responsive Grid.
 *
 * Pagination slices are derived state, computed purely during render —
 * NO useEffect, NO secondary useState for visibleItems or totalPages.
 * Stable keys: key={clip._id} (never array index).
 */

import { EvidenceCard } from './EvidenceCard';

export function EvidenceGrid({ clips = [], page, pageSize = 6 }) {
  // Pure derivation at render time.
  const totalPages = Math.ceil(clips.length / pageSize) || 1;
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visibleItems = clips.slice(startIdx, startIdx + pageSize);

  if (clips.length === 0) {
    return (
      <div className="evidence-container">
        <div className="empty-state">
          <p>No clips available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="evidence-container">
      <div className="grid-layout">
        {visibleItems.map((clip) => (
          <EvidenceCard key={clip._id} clip={clip} />
        ))}
      </div>
    </div>
  );
}
