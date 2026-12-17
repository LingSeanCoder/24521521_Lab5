import { LogIn, LogOut, ShieldCheck, AlertTriangle, UserCheck } from 'lucide-react';

/**
 * Authentication Bar — shows user status, sign-in/out, and config notice.
 * Props: { user, isAuthLoading, isFirebaseConfigured, isDemoMode, authError, onSignIn, onSignOut }
 */
export default function AuthBar({
  user,
  isAuthLoading,
  isFirebaseConfigured,
  isDemoMode,
  authError,
  onSignIn,
  onSignOut,
}) {
  if (isAuthLoading) {
    return (
      <div className="auth-bar" role="status" aria-live="polite">
        <span className="auth-status">Verifying authentication…</span>
      </div>
    );
  }

  return (
    <div className="auth-bar" role="region" aria-label="Authentication">
      {isDemoMode && (
        <div className="unconfigured-notice" role="status" style={{background: 'rgba(56, 189, 248, 0.1)', borderColor: 'var(--accent)', color: 'var(--accent)'}}>
          <UserCheck size={14} aria-hidden="true" />
          <strong>DEMO MODE</strong> — Firebase not configured. Click "Demo Sign In" to simulate authentication.
        </div>
      )}

      {!isDemoMode && !isFirebaseConfigured && (
        <div className="unconfigured-notice" role="alert">
          <AlertTriangle size={14} aria-hidden="true" />
          Firebase not configured — set VITE_FIREBASE_* in .env
        </div>
      )}

      {authError && (
        <div className="unconfigured-notice" role="alert" style={{marginRight: '8px'}}>
          <AlertTriangle size={14} aria-hidden="true" />
          {authError}
        </div>
      )}

      {user ? (
        <>
          <div className="auth-status">
            <ShieldCheck size={14} aria-hidden="true" />
            Signed in as <strong>{user.name}</strong> ({user.role})
            {isDemoMode && <span style={{marginLeft: '8px', fontSize: '11px', color: 'var(--accent)'}}>● DEMO</span>}
          </div>
          <button
            type="button"
            className="auth-btn"
            onClick={onSignOut}
            aria-label={isDemoMode ? 'Demo sign out' : 'Sign out'}
          >
            <LogOut size={18} aria-hidden="true" />
          </button>
        </>
      ) : (
        <button
          type="button"
          className="auth-btn primary"
          onClick={onSignIn}
          disabled={!isFirebaseConfigured && !isDemoMode}
          aria-label={isDemoMode ? 'Demo sign in (simulated)' : 'Sign in with Google'}
        >
          <LogIn size={18} aria-hidden="true" />
          <span>{isDemoMode ? 'Demo Sign In' : 'Sign in with Google'}</span>
        </button>
      )}
    </div>
  );
}
