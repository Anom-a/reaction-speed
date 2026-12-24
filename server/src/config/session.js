import session from 'express-session';
import { RedisStore } from 'connect-redis';
import { redisClient } from './redis.js';
import { env } from './env.js';

export const SESSION_COOKIE_NAME = 'connect.sid';

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  store: new RedisStore({ client: redisClient }),
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
});
