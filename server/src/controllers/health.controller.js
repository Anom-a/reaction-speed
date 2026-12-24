import { checkHealth } from '../services/health.service.js';

export function getHealth(req, res) {
  const status = checkHealth();
  res.status(200).json(status);
}

