import { useState, useEffect, useCallback, useRef } from 'react';
import { Menu, ChevronDown, Wifi, WifiOff } from 'lucide-react';
import { ROOMS, DEFAULT_ROOM_ID, getRoomById } from './data/rooms.js';
import { subscribeAuthState, signInWithGoogle, signOutUser, getCurrentIdToken, isFirebaseConfigured, isDemoMode } from './services/firebase.js';
import { fetchRoomMessages, sendRoomMessage, ApiError } from './services/chatApi.js';
import { useScopedPusherRoom } from './hooks/useScopedPusherRoom.js';
import AuthBar from './components/AuthBar.jsx';
import RoomDrawer from './components/RoomDrawer.jsx';
import MessageList from './components/MessageList.jsx';
import MessageComposer from './components/MessageComposer.jsx';

/**
 * Main App — Wires multi-room real-time chat with single WebSocket.
 */
export default function App() {
  // Auth state
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Room state
  const [activeRoomId, setActiveRoomId] = useState(DEFAULT_ROOM_ID);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  // Refs for deduplication
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // Auth state subscription (handles both real Firebase and demo mode)
  useEffect(() => {
    const unsubscribe = subscribeAuthState((authUser) => {
      setUser(authUser);
      setIsAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Active room metadata
  const activeRoom = getRoomById(activeRoomId);

  // Fetch history when user or room changes
  useEffect(() => {
    if (!user || !activeRoomId) {
      setMessages([]);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getCurrentIdToken().then((idToken) => {
      if (!idToken) {
        setError(new ApiError('No ID token available', 401));
        setIsLoading(false);
        return;
      }

      fetchRoomMessages(activeRoomId, idToken, { signal: controller.signal })
        .then((data) => {
          if (!controller.signal.aborted) {
            setMessages(data);
            setIsLoading(false);
          }
        })
        .catch((err) => {
          if (!controller.signal.aborted) {
            if (err instanceof ApiError && err.status === 401) {
              setError(new ApiError('Session expired — please sign in again', 401));
            } else {
              setError(err);
            }
            setIsLoading(false);
          }
        });
    });

    return () => controller.abort();
  }, [user, activeRoomId]);

  // Handle incoming real-time messages (deduplicate by _id)
  const handleIncomingMessage = useCallback((payload) => {
    messagesRef.current = (prev) =>
      prev.some((m) => m._id === payload._id) ? prev : [...prev, payload];
    setMessages(messagesRef.current);
  }, []);

  // Subscribe to Pusher room channel (only when authenticated)
  const { connectionState, receivedEventCount } = useScopedPusherRoom(
    user ? activeRoomId : null,
    handleIncomingMessage
  );

  // Auth handlers
  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err.message);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
  }, []);

  // Room selection
  const handleSelectRoom = useCallback((roomId) => {
    setActiveRoomId(roomId);
    setIsDrawerOpen(false);
  }, []);

  // Send message
  const handleSend = useCallback(
    async (e) => {
      e.preventDefault();
      if (!user || isSending) return;

      const formData = new FormData(e.currentTarget);
      const text = formData.get('chat-message-input')?.toString().trim();
      const evidenceRef = formData.get('evidenceRef')?.toString().trim() || '';

      if (!text) return;

      setIsSending(true);
      setError(null);

      try {
        const idToken = await getCurrentIdToken();
        if (!idToken) throw new ApiError('No ID token available', 401);

        const sentMessage = await sendRoomMessage({ roomId: activeRoomId, text, evidenceRef }, idToken);
        e.currentTarget.reset();

        // Optimistic update: add message to local state immediately
        // (Pusher will also deliver it, but deduplication prevents duplicates)
        if (sentMessage) {
          const optimisticMessage = {
            ...sentMessage,
            _id: sentMessage._id || `temp-${Date.now()}`,
            senderUid: user.uid,
            senderName: user.name,
            role: user.role,
            createdAt: sentMessage.createdAt || new Date().toISOString(),
          };
          setMessages((prev) =>
            prev.some((m) => m._id === optimisticMessage._id) ? prev : [...prev, optimisticMessage]
          );
        }
        // Message will also arrive via Pusher; deduplication handles it
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setError(new ApiError('Session expired — please sign in again', 401));
        } else {
          setError(err);
        }
      } finally {
        setIsSending(false);
      }
    },
    [user, activeRoomId, isSending]
  );

  // Character count for textarea
  useEffect(() => {
    const textarea = document.getElementById('chat-message-input');
    const counter = document.getElementById('char-count-value');
    if (textarea && counter) {
      const update = () => (counter.textContent = textarea.value.length);
      textarea.addEventListener('input', update);
      update();
      return () => textarea.removeEventListener('input', update);
    }
  }, []);

  return (
    <div className="app-shell">
      {/* Skip link for accessibility */}
      <a href="#main-chat" className="skip-link">
        Skip to chat messages
      </a>

      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <button
            type="button"
            className="drawer-toggle-btn"
            aria-expanded={isDrawerOpen}
            aria-controls="room-drawer-panel"
            aria-label="Toggle rooms drawer"
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="room-title-block">
            <span className="room-title">{activeRoom.name}</span>
            <span className="room-subtitle">{activeRoom.subtitle}</span>
          </div>
        </div>

        <div className="header-spacer" />

        {/* WS Diagnostic Pill */}
        <div
          className={`ws-status-pill ${connectionState}`}
          role="status"
          aria-live="polite"
        >
          <span className="dot" aria-hidden="true" />
          <span>
            WS: {connectionState === 'connected' ? 'connected' : connectionState}
            {' '}
            <Wifi size={12} aria-hidden="true" />
            {' '}
            {receivedEventCount} events
          </span>
        </div>

        {/* Auth Bar */}
        <AuthBar
          user={user}
          isAuthLoading={isAuthLoading}
          isFirebaseConfigured={isFirebaseConfigured}
          isDemoMode={isDemoMode}
          authError={authError}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />
      </header>

      {/* Main Workspace */}
      <main className="chat-workspace">
        {/* Room Drawer */}
        <RoomDrawer
          rooms={ROOMS}
          activeRoomId={activeRoomId}
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onSelectRoom={handleSelectRoom}
        />

        {/* Messages Panel */}
        <section className="messages-panel" aria-label={activeRoom.name}>
          <header className="messages-header">
            <h2 style={{margin: 0, fontSize: '14px', fontWeight: 700}}>
              {activeRoom.name}
            </h2>
          </header>
          <MessageList
            messages={messages}
            currentUserUid={user?.uid}
            isLoading={isLoading}
            error={error}
            activeRoom={activeRoom}
          />
          <MessageComposer
            activeRoomId={activeRoomId}
            disabled={!user}
            isSending={isSending}
            onSend={handleSend}
          />
        </section>
      </main>
    </div>
  );
}
