import { fetchHealth } from '../api/healthApi.js';

export async function getBackendHealth() {
  return fetchHealth();
}

