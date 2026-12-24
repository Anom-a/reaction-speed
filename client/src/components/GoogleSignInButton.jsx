import { useEffect, useRef } from 'react';
import { config } from '../config/env.js';

export function GoogleSignInButton({ onCredential, onError }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);

  onCredentialRef.current = onCredential;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!config.googleClientId || !containerRef.current) {
      return undefined;
    }

    let cancelled = false;

    function renderGoogleButton() {
      if (cancelled || !window.google?.accounts?.id || !containerRef.current) {
        return false;
      }

      containerRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: config.googleClientId,
        callback: async (response) => {
          if (!response?.credential) {
            onErrorRef.current?.('Google sign-in did not return a credential');
            return;
          }
          try {
            await onCredentialRef.current(response.credential);
          } catch (err) {
            onErrorRef.current?.(err.message || 'Sign-in failed');
          }
        },
      });

      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
      });

      return true;
    }

    if (renderGoogleButton()) {
      return () => {
        cancelled = true;
      };
    }

    const intervalId = window.setInterval(() => {
      if (renderGoogleButton()) {
        window.clearInterval(intervalId);
      }
    }, 100);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  if (!config.googleClientId) {
    return <p>Set VITE_GOOGLE_CLIENT_ID to enable Google Sign-In.</p>;
  }

  return <div ref={containerRef} />;
}
