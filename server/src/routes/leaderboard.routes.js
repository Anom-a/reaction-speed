import { Router } from 'express';
import { getCacheStats, getLeaderboard } from '../services/leaderboard.service.js';

const router = Router();

router.get('/leaderboard', async (req, res, next) => {
  try {
    const { entries, cacheStatus } = await getLeaderboard();
    res.set('X-Cache', cacheStatus);
    res.json(entries);
  } catch (err) {
    next(err);
  }
});

router.get('/cache/stats', async (req, res, next) => {
  try {
    const stats = await getCacheStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

export default router;
