/**
 * Message List — Semantic, accessible, WCAG 2.2 AA.
 * Props: { messages, currentUserUid, isLoading, error, activeRoom }
 */
export default function MessageList({ messages, currentUserUid, isLoading, error, activeRoom }) {
  // Loading state
  if (isLoading) {
    return (
      <div className="state-message" role="status" aria-live="polite">
        <div className="state-spinner" aria-hidden="true" />
        <span>Loading messages…</span>
      </div>
    );
  }

  // Error state (401, network, etc.)
  if (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStatus = error.status || (error.response?.status);
    return (
      <div className="error-alert" role="alert" aria-live="assertive">
        <span>⚠</span>
        <span>{errorMessage}</span>
        {errorStatus === 401 && <span style={{marginLeft: 'auto', fontWeight: 600}}>Please sign in again</span>}
      </div>
    );
  }

  // Empty state
  if (!messages || messages.length === 0) {
    return (
      <div className="state-message">
        <span style={{fontSize: '48px', lineHeight: 1}}>💬</span>
        <span>No messages yet in <strong>{activeRoom?.name}</strong></span>
        <span style={{fontSize: '13px', color: 'var(--text-muted)'}}>Start the conversation!</span>
      </div>
    );
  }

  return (
    <div
      className="message-list"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label={`${activeRoom?.name} messages`}
      id="main-chat"
    >
      {messages.map((msg) => {
        const isOwn = msg.senderUid === currentUserUid;
        const bubbleClass = isOwn ? 'own' : msg.senderUid === 'system-seed' ? 'system' : 'peer';

        return (
          <article
            key={msg._id}
            className={`message-bubble ${bubbleClass}`}
            data-sender={msg.senderName}
          >
            <header className="message-meta">
              <span className="message-sender">{msg.senderName}</span>
              <span className={`message-role ${msg.role}`}>{msg.role}</span>
              {msg.evidenceRef && (
                <span className="message-evidence">{msg.evidenceRef}</span>
              )}
            </header>
            <p className="message-text">{msg.text}</p>
            <time className="message-time" dateTime={msg.createdAt}>
              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </time>
          </article>
        );
      })}
    </div>
  );
}
