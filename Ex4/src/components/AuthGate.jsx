/**
 * AuthGate — Exercise 2.1
 *
 * Firebase v10+ authentication gate. Renders a minimalist sign-in card when
 * unauthenticated, or a compact user status bar (display name + sign out) when
 * signed in. Every control meets the 44x44px touch-target requirement.
 */

/**
 * @param {Object} props
 * @param {import('firebase/auth').User | null} props.user
 * @param {boolean} props.isAuthLoading
 * @param {Function} props.onSignIn
 * @param {Function} props.onSignOut
 * @param {string} [props.authError]
 */
export function AuthGate({ user, isAuthLoading, onSignIn, onSignOut, authError }) {
  if (isAuthLoading) {
    return (
      <section className="auth-gate" aria-label="Authentication">
        <div className="auth-gate__card">
          <p>Checking authentication…</p>
        </div>
      </section>
    );
  }

  if (user) {
    const displayName = user.displayName || user.email || 'Signed in';

    return (
      <div className="auth-status" aria-label="Signed in user">
        <div className="auth-status__user">
          <span className="auth-status__name">{displayName}</span>
          {user.email ? <span>{user.email}</span> : null}
        </div>
        <button
          type="button"
          className="auth-status__signout"
          onClick={onSignOut}
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <section className="auth-gate" aria-label="Authentication">
      <div className="auth-gate__card">
        <h2>Sign in to join the chat</h2>
        <p>Authenticate with Google to send and receive real-time messages.</p>

        {authError ? (
          <p className="auth-gate__error" role="alert">
            {authError}
          </p>
        ) : null}

        <button
          type="button"
          className="auth-gate__signin"
          onClick={onSignIn}
          disabled={isAuthLoading}
        >
          Sign in with Google
        </button>
      </div>
    </section>
  );
}
