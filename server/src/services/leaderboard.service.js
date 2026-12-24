import { prisma } from '../config/prisma.js';
import { redisClient } from '../config/redis.js';

const LEADERBOARD_CACHE_KEY = 'leaderboard:v1';
const LEADERBOARD_TTL_SECONDS = 30;
const CACHE_HIT_KEY = 'cache:hit';
const CACHE_MISS_KEY = 'cache:miss';

export async function getLeaderboard() {
  const cached = await redisClient.get(LEADERBOARD_CACHE_KEY);
  if (cached) {
    await redisClient.incr(CACHE_HIT_KEY);
    console.log('[leaderboard] X-Cache: HIT');
    return { entries: JSON.parse(cached), cacheStatus: 'HIT' };
  }

  await redisClient.incr(CACHE_MISS_KEY);
  console.log('[leaderboard] X-Cache: MISS');

  const grouped = await prisma.result.groupBy({
    by: ['userId'],
    _min: { averageMs: true },
    orderBy: { _min: { averageMs: 'asc' } },
    take: 10,
  });

  const userIds = grouped.map((g) => g.userId);
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, picture: true },
      })
    : [];

  const userMap = new Map(users.map((u) => [u.id, u]));
  const entries = grouped
    .map((g) => {
      const user = userMap.get(g.userId);
      if (!user) return null;
      return {
        name: user.name,
        picture: user.picture,
        averageMs: g._min.averageMs,
      };
    })
    .filter(Boolean);

  await redisClient.set(LEADERBOARD_CACHE_KEY, JSON.stringify(entries), {
    EX: LEADERBOARD_TTL_SECONDS,
  });

  return { entries, cacheStatus: 'MISS' };
}

export async function getCacheStats() {
  const [hit, miss] = await Promise.all([
    redisClient.get(CACHE_HIT_KEY),
    redisClient.get(CACHE_MISS_KEY),
  ]);

  return {
    hit: Number(hit || 0),
    miss: Number(miss || 0),
  };
}

export async function invalidateLeaderboardCache() {
  await redisClient.del(LEADERBOARD_CACHE_KEY);
}
