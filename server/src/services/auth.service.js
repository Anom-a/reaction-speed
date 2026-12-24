import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { findUserById, upsertGoogleUser } from '../repositories/user.repository.js';

const oauthClient = new OAuth2Client(env.googleClientId);

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    picture: user.picture,
    createdAt: user.createdAt,
  };
}

export async function verifyAndUpsertGoogleUser(idToken) {
  if (!env.googleClientId) {
    const err = new Error('GOOGLE_CLIENT_ID is not configured');
    err.status = 500;
    throw err;
  }

  let ticket;
  try {
    ticket = await oauthClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
  } catch {
    const err = new Error('Invalid Google ID token');
    err.status = 401;
    throw err;
  }

  const payload = ticket.getPayload();
  if (!payload?.sub) {
    const err = new Error('Invalid Google ID token payload');
    err.status = 401;
    throw err;
  }

  const user = await upsertGoogleUser({
    googleSub: payload.sub,
    name: payload.name || payload.email || 'User',
    picture: payload.picture ?? null,
  });

  return toPublicUser(user);
}

export async function getAuthenticatedUser(userId) {
  const user = await findUserById(userId);
  return user ? toPublicUser(user) : null;
}
