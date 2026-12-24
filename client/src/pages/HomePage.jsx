import { useState } from 'react';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { UserRow } from '../components/UserRow.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useHealth } from '../hooks/useHealth.js';

export function HomePage() {
  const status = useHealth();
  const { user, loading, error, loginWithGoogle, logout } = useAuth();
  const [authError, setAuthError] = useState(null);

  const handleLogout = async () => {
    setAuthError(null);
    try {
      await logout();
    } catch (err) {
      setAuthError(err.message || 'Log out failed');
    }
  };

  return (
    <main>
      <h1>Reaction Speed Test</h1>
      <StatusBadge status={status} />

      <section aria-label="Authentication" style={{ marginTop: '1rem' }}>
        {loading ? (
          <p>Checking session...</p>
        ) : user ? (
          <UserRow user={user} onLogout={handleLogout} />
        ) : (
          <GoogleSignInButton
            onCredential={loginWithGoogle}
            onError={setAuthError}
          />
        )}
        {(authError || error) && (
          <p role="alert" style={{ color: 'crimson' }}>
            {authError || error}
          </p>
        )}
      </section>
    </main>
  );
}

