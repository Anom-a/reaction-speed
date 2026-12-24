import { useCallback, useEffect, useState } from 'react';
import {
  loginWithGoogleCredential,
  logoutSession,
  restoreSession,
} from '../services/authService.js';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((restoredUser) => {
        if (active) setUser(restoredUser);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    setError(null);
    const loggedInUser = await loginWithGoogleCredential(credential);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    await logoutSession();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    error,
    loginWithGoogle,
    logout,
  };
}
