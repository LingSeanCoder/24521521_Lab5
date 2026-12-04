/**
 * Split Context hooks — Exercise 0.1
 *
 * Components that only trigger actions should call useAppDispatch() so they
 * do NOT re-render when state changes.
 */

import { useContext } from 'react';

import { AppDispatchContext, AppStateContext } from './AppProvider.jsx';

/**
 * Reads AppStateContext. Throws if used outside AppProvider.
 *
 * @returns {Object} Current app state { theme, activeTab }.
 */
export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === null) {
    throw new Error(
      'useAppState must be used within an AppProvider. Wrap the component tree with <AppProvider>.'
    );
  }
  return context;
}

/**
 * Reads AppDispatchContext. Throws if used outside AppProvider.
 *
 * @returns {Function} Redux-style dispatch function.
 */
export function useAppDispatch() {
  const context = useContext(AppDispatchContext);
  if (context === null) {
    throw new Error(
      'useAppDispatch must be used within an AppProvider. Wrap the component tree with <AppProvider>.'
    );
  }
  return context;
}
