/**
 * EvidenceCard — Exercise 0.2
 *
 * Pure presentational component. Receives a single `clip` and renders its
 * metadata using semantic HTML. No context, no state, no side-effects.
 */

export function EvidenceCard({ clip }) {
  return (
    <article className="evidence-card">
      <h3 className="card-title">{clip.title}</h3>
      <p className="card-category">
        <strong>Category:</strong> {clip.category}
      </p>
      <p className="card-duration">
        <strong>Duration:</strong> {clip.duration}
      </p>
      <p className="card-timestamp">
        <strong>Captured:</strong> {clip.timestamp}
      </p>
      <p className="card-status">
        <strong>Status:</strong> {clip.status}
      </p>
    </article>
  );
}
