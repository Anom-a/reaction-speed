import crypto from 'node:crypto';

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
}

export function requireCsrf(req, res, next) {
  const headerToken = req.get('X-CSRF-Token');
  const sessionToken = req.session?.csrfToken;

  if (!headerToken || !sessionToken) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  const a = Buffer.from(headerToken);
  const b = Buffer.from(sessionToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  return next();
}
