// backend/middleware/errorHandler.js
// Wrap serverless handlers to centralize error formatting and optional Sentry reporting.
// Usage:
//   import { withErrorHandler } from '../../middleware/errorHandler.js';
//   export default withErrorHandler(async (req,res) => { ... });

import process from 'process';

const SENTRY_DSN = process.env.SENTRY_DSN || null;
let sentryInitialized = false;
let Sentry = null;

function initSentry() {
  if (!SENTRY_DSN || sentryInitialized) return;
  try {
    // lazy require so dependency is optional
    // If you want Sentry, add @sentry/node to package.json
    Sentry = require('@sentry/node');
    Sentry.init({ dsn: SENTRY_DSN, tracesSampleRate: 0.1 });
    sentryInitialized = true;
  } catch (err) {
    console.warn('[errorHandler] Sentry init failed (optional)', err.message);
  }
}

export function withErrorHandler(handler) {
  return async function wrapped(req, res) {
    try {
      return await handler(req, res);
    } catch (err) {
      // initialize Sentry only when needed
      if (SENTRY_DSN && !sentryInitialized) initSentry();
      if (Sentry) {
        try { Sentry.captureException(err); } catch (_e) { console.warn('sentry capture failed'); }
      }

      // log full error server-side
      console.error('[withErrorHandler] error:', err && err.stack ? err.stack : err);

      // Friendly client response with optional debug info (only in non-prod)
      const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
      const body = {
        error: 'server_error',
        message: isProd ? 'Internal server error' : (err.message || String(err))
      };

      // include a trace id when available
      if (err && err.trace_id) body.trace_id = err.trace_id;

      res.status(err && err.statusCode ? err.statusCode : 500).json(body);
    }
  };
}

export default withErrorHandler;
