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
