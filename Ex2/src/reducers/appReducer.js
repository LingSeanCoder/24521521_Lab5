/**
 * Pure state logic layer — Exercise 0.1
 *
 * appReducer is 100% pure:
 *   - Immutable updates only (spread into new objects).
 *   - Zero DOM access (no document/window).
 *   - Zero localStorage.
 *   - Zero side-effects (no fetch, setTimeout, console.log).
 *   - Deterministic: same (state, action) always yields same result.
 */

/** Initial application state. */
export const INITIAL_APP_STATE = {
  theme: 'dark',
  activeTab: 'reels',
};

/** Action type constants. */
export const APP_ACTIONS = {
  TOGGLE_THEME: 'TOGGLE_THEME',
  SET_THEME: 'SET_THEME',
  SET_ACTIVE_TAB: 'SET_ACTIVE_TAB',
};

/**
 * Valid theme values.
 * @typedef {'dark' | 'light'} Theme
 */

/**
 * Pure reducer for the app shell state.
 *
 * @param {Object} state - Current app state.
 * @param {string} state.theme - 'dark' | 'light'.
 * @param {string} state.activeTab - Active tab id.
 * @param {Object} action - Redux-style action { type, payload? }.
 * @returns {Object} New state object (never mutates input).
 */
export function appReducer(state, action) {
  const { type, payload } = action;

  switch (type) {
    case APP_ACTIONS.TOGGLE_THEME:
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark',
      };

    case APP_ACTIONS.SET_THEME:
      if (payload !== 'dark' && payload !== 'light') {
        throw new Error(
          `[appReducer] Invalid theme payload: "${payload}". Expected 'dark' or 'light'.`
        );
      }
      return {
        ...state,
        theme: payload,
      };

    case APP_ACTIONS.SET_ACTIVE_TAB:
      return {
        ...state,
        activeTab: payload,
      };

    default:
      /**
       * Unknown action type.
       * Returns state unchanged (defensive, crash-safe fallback).
       * Callers should never dispatch unknown types; this keeps the
       * reducer total so the app cannot be broken by a stray action.
       */
      return state;
  }
}
