import { config } from '../config/env.js';
import { apiRequest } from './httpClient.js';

export function submitRoundResult(times) {
  return apiRequest('/api/results', {
    method: 'POST',
    body: JSON.stringify({ times }),
  });
}

export function fetchMyResults() {
  return apiRequest('/api/results/me');
}

export async function fetchLeaderboard() {
  const response = await fetch(`${config.apiUrl}/api/leaderboard`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const cacheStatus = response.headers.get('X-Cache') || 'MISS';
  const entries = await response.json();
  return { entries, cacheStatus };
}

export function fetchCacheStats() {
  return apiRequest('/api/cache/stats');
}
