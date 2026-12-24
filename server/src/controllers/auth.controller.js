import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env.js';
import { SESSION_COOKIE_NAME } from '../config/session.js';
import {
  getAuthenticatedUser,
  verifyAndUpsertGoogleUser,
} from '../services/auth.service.js';

const googleLoginSchema = z
  .object({
    credential: z.string().min(1).optional(),
    idToken: z.string().min(1).optional(),
  })
  .refine((data) => Boolean(data.credential || data.idToken), {
    message: 'Google ID token is required',
  });

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

function destroySession(req) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => (err ? reject(err) : resolve()));
  });
}

export async function googleLogin(req, res, next) {
  try {
    const parsed = googleLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Google ID token is required' });
    }

    const idToken = parsed.data.credential || parsed.data.idToken;
    const user = await verifyAndUpsertGoogleUser(idToken);
    const csrfToken = crypto.randomBytes(32).toString('hex');

    await regenerateSession(req);
    req.session.userId = user.id;
    req.session.csrfToken = csrfToken;
    await saveSession(req);

    return res.status(200).json({ user, csrfToken });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    if (!req.session?.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await getAuthenticatedUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.session.csrfToken) {
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      await saveSession(req);
    }

    return res.status(200).json({
      user,
      csrfToken: req.session.csrfToken,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await destroySession(req);
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.nodeEnv === 'production',
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return next(err);
  }
}
