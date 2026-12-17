import { Send } from 'lucide-react';

/**
 * Message Composer — Semantic form with room-aware evidence field.
 * Props: { activeRoomId, disabled, isSending, onSend }
 */
export default function MessageComposer({ activeRoomId, disabled, isSending, onSend }) {
  const showEvidenceRef = activeRoomId === 'appeal-hub';

  return (
    <form
      className="composer-form"
      onSubmit={onSend}
      noValidate
    >
      <div className="composer-input-row">
        <label htmlFor="chat-message-input" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-message-input"
          className="composer-textarea"
          placeholder={disabled ? 'Sign in to send messages' : 'Type a message…'}
          rows={1}
          disabled={disabled}
          maxLength={2000}
          required
          aria-describedby="char-count"
        />
        <button
          type="submit"
          className="composer-send-btn"
          disabled={disabled || isSending}
          aria-label={isSending ? 'Sending…' : 'Send message'}
        >
          <Send size={20} aria-hidden="true" />
        </button>
      </div>

      {showEvidenceRef && (
        <div>
          <label htmlFor="evidence-ref-input" style={{display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px'}}>
            Evidence Reference (optional)
          </label>
          <input
            id="evidence-ref-input"
            type="text"
            className="evidence-input"
            name="evidenceRef"
            placeholder="e.g., clip-himass-grandfinals-r4"
            maxLength={120}
            disabled={disabled}
          />
        </div>
      )}

      <div id="char-count" className="char-count" aria-live="polite">
        <span id="char-count-value">0</span> / 2000
      </div>
    </form>
  );
}
