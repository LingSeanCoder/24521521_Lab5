/**
 * ChatRoom — Exercise 2.1 & 2.2
 *
 * Real-time messaging room backed by the token-verified messages API and the
 * leak-free useRealtimeRoom Pusher hook. Incoming messages are deduplicated by
 * their stable `_id` so POST responses and Change Stream broadcasts never
 * produce duplicate React keys.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchRoomMessages, sendRoomMessage } from '../services/messagesApi';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';

const ROOMS = ['general', 'lab5-s3t'];

/**
 * Format an ISO timestamp for display in the message meta row.
 * @param {string} value
 * @returns {string}
 */
function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * @param {Object} props
 * @param {import('firebase/auth').User} props.user
 */
export function ChatRoom({ user }) {
  const [roomId, setRoomId] = useState('general');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  // Initial room history — refetch when the room or authenticated user changes.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function loadHistory() {
      try {
        const idToken = await user.getIdToken();
        const history = await fetchRoomMessages(roomId, idToken, {
          signal: controller.signal,
        });
        if (!cancelled) {
          setMessages(history);
          setError('');
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !cancelled) {
          console.error('[ChatRoom] Failed to load history:', err.message);
          setError('Could not load message history.');
        }
      }
    }

    setMessages([]);
    loadHistory();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [roomId, user]);

  // Deduplicate live inserts by stable _id (never array index).
  const handleIncomingMessage = useCallback((incoming) => {
    setMessages((prev) =>
      prev.some((msg) => msg._id === incoming._id)
        ? prev
        : [...prev, incoming]
    );
  }, []);

  useRealtimeRoom(roomId, handleIncomingMessage);

  // Keep the latest message in view.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const text = draft.trim();
      if (!text || isSending) return;

      setIsSending(true);
      setError('');

      try {
        const idToken = await user.getIdToken();
        const created = await sendRoomMessage({ roomId, text }, idToken);

        setMessages((prev) =>
          prev.some((msg) => msg._id === created._id)
            ? prev
            : [...prev, created]
        );
        setDraft('');
      } catch (err) {
        console.error('[ChatRoom] Failed to send message:', err.message);
        setError('Message could not be sent. Please try again.');
      } finally {
        setIsSending(false);
      }
    },
    [draft, isSending, roomId, user]
  );

  return (
    <section className="chat-shell" aria-label="Realtime chat">
      <div className="room-switcher" role="group" aria-label="Chat rooms">
        {ROOMS.map((room) => (
          <button
            key={room}
            type="button"
            aria-pressed={roomId === room}
            onClick={() => setRoomId(room)}
          >
            {room}
          </button>
        ))}
      </div>

      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 ? (
          <p className="chat-empty">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderUid === user.uid;
            return (
              <article
                key={msg._id}
                className={`chat-bubble ${isOwn ? 'chat-bubble--own' : ''}`}
              >
                <div className="chat-bubble__meta">
                  <span className="chat-bubble__sender">
                    {msg.senderName || 'Unknown'}
                  </span>
                  <time dateTime={msg.createdAt}>
                    {formatTime(msg.createdAt)}
                  </time>
                </div>
                <p className="chat-bubble__text">{msg.text}</p>
              </article>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`Message #${roomId}`}
          aria-label="Message text"
          maxLength={2000}
        />
        <button type="submit" disabled={isSending || !draft.trim()}>
          {isSending ? 'Sending…' : 'Send'}
        </button>
      </form>

      {error ? (
        <p className="auth-gate__error" role="alert" style={{ padding: '0 0.75rem 0.5rem' }}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
