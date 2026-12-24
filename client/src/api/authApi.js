import { apiRequest } from './httpClient.js';

export function postGoogleLogin(credential) {
  return apiRequest('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  });
}

export function fetchCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function postLogout() {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
  });
}
