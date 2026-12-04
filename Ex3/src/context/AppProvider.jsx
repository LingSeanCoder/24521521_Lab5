/**
 * Split Context architecture — Exercise 0.1
 *
 * Replaces the monolithic FormContext with two separate contexts so that
 * dispatch-only consumers never re-render when state changes.
 *
 * The only side-effect in this layer is the dedicated useEffect below that
 * syncs document.documentElement.dataset.theme. appReducer stays 100% pure
 * (zero DOM access, zero localStorage, zero side-effects).
 */

import { createContext, useEffect, useReducer } from 'react';

import { appReducer, INITIAL_APP_STATE } from '../reducers/appReducer';

/**
 * Provides { state } only. Consumers re-render when state changes.
 */
export const AppStateContext = createContext(null);

/**
 * Provides { dispatch } only. Consumers never re-render on state change.
 */
export const AppDispatchContext = createContext(null);

/**
 * Root app state provider.
 *
 * Wraps children with split contexts and keeps the external DOM attribute
 * document.documentElement.dataset.theme in sync with state.theme.
 * Logic is NOT inverted: 'dark' -> dark mode, 'light' -> light mode.
 */
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);

  /**
   * Single dedicated side-effect: sync theme to DOM.
   * Runs only when state.theme changes. Never lives inside appReducer.
   */
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
