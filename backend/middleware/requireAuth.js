// backend/middleware/requireAuth.js
// Middleware wrapper for Vercel serverless function handlers.
// Usage:
//   import { requireAuth } from '../../middleware/requireAuth.js';
//   export default requireAuth(async (req,res) => { ... });
// Options:
//   requireAuth(handler, { admin: true })  -> requires user.role === 'admin'

import { verifyToken } from '../lib/auth.js';
import { getClient } from '../lib/db.js';

/**
 * requireAuth: wraps a handler and ensures a valid JWT is provided.
 * @param {Function} handler - async function (req,res)
 * @param {Object} opts - { admin: boolean } optional
 */
export function requireAuth(handler, opts = {}) {
  const { admin = false } = opts;

  return async function wrapped(req, res) {
    try {
      const authHeader = (req.headers?.authorization) || (req.headers?.Authorization) || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

      if (!token) return res.status(401).json({ error: 'missing_authorization' });

      const payload = verifyToken(token);
      if (!payload) return res.status(401).json({ error: 'invalid_token' });

      // Attach payload to req.user
      req.user = payload;

      // Optional: fetch user record from DB to validate role or status
      if (payload.email) {
        const client = await getClient();
        try {
          const r = await client.query('SELECT id, email, full_name, role FROM users WHERE email = $1 LIMIT 1', [payload.email]);
          if (r.rowCount === 1) {
            req.user.db = r.rows[0];
          }
        } catch (err) {
          // ignore DB lookup errors (do not block request because of audit-read failure)
          console.warn('[requireAuth] user lookup failed', err?.message);
        } finally {
          client.release();
        }
      }

      if (admin && req.user?.role !== 'admin' && req.user?.db?.role !== 'admin') {
        return res.status(403).json({ error: 'admin_required' });
      }

      return await handler(req, res);
    } catch (err) {
      console.error('[requireAuth] unexpected error', err);
      return res.status(500).json({ error: 'auth_failure', detail: String(err) });
    }
  };
}

export default requireAuth;
