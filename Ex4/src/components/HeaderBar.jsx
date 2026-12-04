/**
 * HeaderBar — Exercise 0.1 & 3.2
 *
 * Top navigation + theme switcher demonstrating Split Context consumption:
 *   - ThemeToggleButton (memoized) consumes ONLY useAppDispatch() → it does NOT
 *     re-render when activeTab changes, proving dispatch-only consumers are
 *     isolated from state updates.
 *   - HeaderBar consumes useAppState() for theme/activeTab and useAppDispatch()
 *     to switch tabs.
 *
 * Exercise 3.2: crisp lucide-react icons and the AgentStatusBadge pill.
 */

import { memo, useCallback } from 'react';
import {
  Film,
  LayoutGrid,
  MessageSquare,
  Moon,
  Sun,
} from 'lucide-react';

import { APP_ACTIONS } from '../reducers/appReducer';
import { useAppDispatch, useAppState } from '../context/useAppContext';
import { AgentStatusBadge } from './AgentStatusBadge';

const TAB_BUTTON_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
};

const HEADER_ACTIONS_STYLE = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

/**
 * Memoized theme toggle. Dispatch-only consumer: reads nothing from
 * AppStateContext, so it never re-renders when activeTab changes.
 * Receives `theme` purely as a prop for display.
 */
const ThemeToggleButton = memo(({ theme }) => {
  const dispatch = useAppDispatch();

  const handleToggle = useCallback(() => {
    dispatch({ type: APP_ACTIONS.TOGGLE_THEME });
  }, [dispatch]);

  const isLight = theme === 'light';
  const Icon = isLight ? Sun : Moon;

  return (
    <button
      type="button"
      className="touch-btn theme-toggle"
      aria-label="Toggle dark/light theme"
      aria-pressed={isLight}
      onClick={handleToggle}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
});

ThemeToggleButton.displayName = 'ThemeToggleButton';

/**
 * Top navigation bar.
 *
 * @param {Object} props
 * @param {Function} [props.onTabChange] Optional callback fired in the tab
 *   click event handler (e.g. to reset page to 1). Not a useEffect.
 */
export function HeaderBar({ onTabChange }) {
  const { theme, activeTab } = useAppState();
  const dispatch = useAppDispatch();

  const handleTabChange = useCallback(
    (nextTab) => {
      dispatch({ type: APP_ACTIONS.SET_ACTIVE_TAB, payload: nextTab });
      if (typeof onTabChange === 'function') {
        onTabChange(nextTab);
      }
    },
    [dispatch, onTabChange]
  );

  const isReels = activeTab === 'reels';
  const isEvidence = activeTab === 'evidence';
  const isChat = activeTab === 'chat';

  return (
    <header className="header-bar">
      <div className="header-brand" aria-label="S3T Lab 5">
        <span className="brand-text">UIT // S3T Lab 5</span>
      </div>

      <nav className="tab-nav" aria-label="Tabs">
        <button
          type="button"
          className={`tab-btn ${isReels ? 'active' : ''}`}
          style={TAB_BUTTON_STYLE}
          aria-pressed={isReels}
          aria-label="Reels tab"
          onClick={() => handleTabChange('reels')}
        >
          <Film size={18} aria-hidden="true" />
          <span>Reels</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${isEvidence ? 'active' : ''}`}
          style={TAB_BUTTON_STYLE}
          aria-pressed={isEvidence}
          aria-label="Evidence tab"
          onClick={() => handleTabChange('evidence')}
        >
          <LayoutGrid size={18} aria-hidden="true" />
          <span>Evidence</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${isChat ? 'active' : ''}`}
          style={TAB_BUTTON_STYLE}
          aria-pressed={isChat}
          aria-label="Chat tab"
          onClick={() => handleTabChange('chat')}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span>Chat</span>
        </button>
      </nav>

      <div className="header-actions" style={HEADER_ACTIONS_STYLE}>
        <AgentStatusBadge />
        <ThemeToggleButton theme={theme} />
      </div>
    </header>
  );
}
