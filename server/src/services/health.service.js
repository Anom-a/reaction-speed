import { getSystemStatus } from '../repositories/health.repository.js';

export function checkHealth() {
  return getSystemStatus();
}

