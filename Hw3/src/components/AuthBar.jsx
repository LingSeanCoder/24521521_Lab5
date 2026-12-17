import { LogIn, LogOut, ShieldCheck, AlertTriangle } from 'lucide-react';

/**
 * Authentication Bar — shows user status, sign-in/out, and config notice.
 * Props: { user, isAuthLoading, isFirebaseConfigured, authError, onSignIn, onSignOut }
 */
export default function AuthBar({
  user,
  isAuthLoading,
  isFirebaseConfigured,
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
      {!isFirebaseConfigured && (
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
          </div>
          <button
            type="button"
            className="auth-btn"
            onClick={onSignOut}
            aria-label="Sign out"
          >
            <LogOut size={18} aria-hidden="true" />
          </button>
        </>
      ) : (
        <button
          type="button"
          className="auth-btn primary"
          onClick={onSignIn}
          disabled={!isFirebaseConfigured}
          aria-label="Sign in with Google"
        >
          <LogIn size={18} aria-hidden="true" />
          <span style={{display: 'none'}}>Sign in with Google</span>
        </button>
      )}
    </div>
  );
}
