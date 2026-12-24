import { apiRequest } from './httpClient.js';

export function fetchHealth() {
  return apiRequest('/health');
}

