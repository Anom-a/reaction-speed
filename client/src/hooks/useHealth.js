import { useEffect, useState } from 'react';
import { getBackendHealth } from '../services/healthService.js';

export function useHealth() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let active = true;

    getBackendHealth()
      .then((data) => {
        if (active) {
          setStatus(data?.ok ? 'online' : 'offline');
        }
      })
      .catch(() => {
        if (active) {
          setStatus('offline');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return status;
}

