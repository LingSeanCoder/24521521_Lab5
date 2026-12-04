/**
 * App.jsx — Exercise 0.1, 0.2, 1.1, 1.2, 2.1, 2.2, 3.1 & 3.2 App Assembly
 *
 * Wraps LabWorkspace inside <AppProvider> (Split Context).
 * Derives filteredClips and totalPages purely during render — ZERO useEffect.
 * Resets page to 1 inside the tab-change event handler (no useEffect needed).
 *
 * Exercise 2.1: subscribes to Firebase v10+ auth state and renders the
 * realtime ChatRoom behind the AuthGate.
 * Exercise 3.1/3.2: registers the WebMCP evidence and support tools.
 */

import { useCallback, useEffect, useState } from 'react';

import { AppProvider } from './context/AppProvider';
import { useAppState } from './context/useAppContext';
import { MOCK_CLIPS } from './data/mockClips';
import { HeaderBar } from './components/HeaderBar';
import { EvidenceGrid } from './components/EvidenceGrid';
import { PaginationControls } from './components/PaginationControls';
import { ReelsFeed } from './components/ReelsFeed';
import { AuthGate } from './components/AuthGate';
import { ChatRoom } from './components/ChatRoom';
import { useEvidenceMcp } from './hooks/useEvidenceMcp';
import { useSupportMcp } from './hooks/useSupportMcp';
import { sendRoomMessage } from './services/messagesApi';
import {
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './services/firebase';

const PAGE_SIZE = 6;

/**
 * Inner workspace component. Consumes split-context state via hooks.
 */
function LabWorkspace() {
  // Fix React 8 Bug: lazy initializer, never useState() returning undefined.
  const [clips] = useState(() => MOCK_CLIPS);
  const [page, setPage] = useState(1);

  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const { activeTab } = useAppState();

  // Exercise 3.1: register the read-only searchEvidenceClips tool.
  useEvidenceMcp(clips);

  // Subscribe to Firebase auth state with proper unsubscribe cleanup.
  useEffect(() => {
    const unsubscribe = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setIsAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Exercise 3.2: token-authenticated mutation used by the HITL-protected
   * sendSupportMessage tool. Throws clearly when the user is not signed in.
   */
  const postMessageToApi = useCallback(
    async (roomId, message) => {
      if (!user) {
        throw new Error(
          'Cannot send support message: no authenticated user is signed in.'
        );
      }

      const idToken = await user.getIdToken();
      return sendRoomMessage({ roomId, text: message }, idToken);
    },
    [user]
  );

  // Exercise 3.2: register the HITL-protected sendSupportMessage tool.
  useSupportMcp(postMessageToApi);

  const handleSignIn = useCallback(async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('[App] Sign-in failed:', err.message);
      setAuthError('Sign-in failed. Please try again.');
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError('');
    try {
      await signOutUser();
    } catch (err) {
      console.error('[App] Sign-out failed:', err.message);
      setAuthError('Sign-out failed. Please try again.');
    }
  }, []);

  // Zero-useEffect Law: derived purely during render.
  const filteredClips = clips.filter((clip) => clip.category === activeTab);
  const totalPages = Math.ceil(filteredClips.length / PAGE_SIZE) || 1;

  /**
   * Tab change handler — resets page to 1 directly in the event handler,
   * NOT inside a useEffect. HeaderBar dispatches SET_ACTIVE_TAB itself.
   */
  const handleTabChange = () => {
    setPage(1);
  };

  return (
    <div className="app-shell">
      <HeaderBar onTabChange={handleTabChange} />
      <main className="container">
        {activeTab === 'chat' ? (
          <>
            <AuthGate
              user={user}
              isAuthLoading={isAuthLoading}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              authError={authError}
            />
            {user ? <ChatRoom user={user} /> : null}
          </>
        ) : activeTab === 'reels' ? (
          <ReelsFeed />
        ) : (
          <>
            <EvidenceGrid
              clips={filteredClips}
              page={page}
              pageSize={PAGE_SIZE}
            />
            <PaginationControls
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </main>
    </div>
  );
}

/**
 * Root app component. Wraps LabWorkspace inside <AppProvider>.
 */
export function App() {
  return (
    <AppProvider>
      <LabWorkspace />
    </AppProvider>
  );
}

export default App;
