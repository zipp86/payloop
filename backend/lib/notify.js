// backend/lib/notify.js
// Lightweight, production-ready notification helper with safe fallbacks.
// - Preferred: push to REALTIME_WEBHOOK_URL (user-provided HTTP endpoint).
// - Fallback: persist events into realtime_events DB table for polling.
// - All calls are non-blocking from caller perspective; errors are logged but do not break transactions.

import { getClient } from '../lib/db.js';
import process from 'process';

const WEBHOOK_URL = process.env.REALTIME_WEBHOOK_URL || null;
const SILENT = process.env.REALTIME_SILENT === 'true';

async function postWebhook(payload) {
  if (!WEBHOOK_URL) return { ok: false, reason: 'no_webhook' };
  try {
    // Node 18+ has global fetch
    const resp = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      // short timeout not available globally; rely on platform defaults
    });
    if (!resp.ok) {
      const text = await resp.text().catch(()=>'<no-body>');
      return { ok: false, status: resp.status, body: text };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
}

/**
 * Persist an event to DB (realtime_events) for consumers that poll.
 * This is used as a reliable fallback when no realtime provider exists.
 */
async function persistEventToDB(client, eventType, payload) {
  const q = `INSERT INTO realtime_events (event_type, payload) VALUES ($1,$2) RETURNING id, created_at`;
  const vals = [eventType, JSON.stringify(payload)];
  const r = await client.query(q, vals);
  return r.rows[0];
}

/**
 * notifyTransactionEvent(txn)
 * - txn: object (transaction_id, type, payer_wallet_id, payee_wallet_id, amount, status, metadata)
 */
export async function notifyTransactionEvent(txn = {}) {
  try {
    const payload = {
      event: 'transaction',
      data: txn,
      ts: new Date().toISOString()
    };

    // Try webhook first (preferred)
    const webhookResult = await postWebhook(payload);
    if (webhookResult.ok) return { delivered: true, channel: 'webhook' };

    // Fallback: persist to DB
    const client = await getClient();
    try {
      const persisted = await persistEventToDB(client, 'transaction', payload);
      return { delivered: false, channel: 'db', persisted };
    } finally {
      client.release();
    }
  } catch (err) {
    // Never throw — caller should not fail because notifications failed.
    console.error('[notifyTransactionEvent] unexpected error', err);
    if (!SILENT) return { ok: false, error: String(err) };
  }
}

/**
 * notifyWalletUpdate(walletId, balances, meta)
 * - walletId: string
 * - balances: object { walletId: balance, ... } or number
 * - meta: optional object
 */
export async function notifyWalletUpdate(walletId, balances, meta = {}) {
  try {
    const payload = {
      event: 'wallet_update',
      walletId,
      balances,
      meta,
      ts: new Date().toISOString()
    };

    const webhookResult = await postWebhook(payload);
    if (webhookResult.ok) return { delivered: true, channel: 'webhook' };

    // Persist event for polling
    const client = await getClient();
    try {
      const persisted = await persistEventToDB(client, 'wallet_update', payload);
      return { delivered: false, channel: 'db', persisted };
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('[notifyWalletUpdate] unexpected error', err);
    if (!SILENT) return { ok: false, error: String(err) };
  }
}

/**
 * drainPendingEvents(webhookUrlOptional)
 * - Optional helper to forward stored DB events to webhook (useful during a worker run).
 */
export async function drainPendingEvents({ batch = 100, webhookUrl = null } = {}) {
  const hook = webhookUrl || WEBHOOK_URL;
  if (!hook) throw new Error('No webhook configured for drainPendingEvents');

  const client = await getClient();
  try {
    await client.query('BEGIN');
    const selectQ = `SELECT id, event_type, payload FROM realtime_events WHERE delivered = false ORDER BY created_at ASC LIMIT $1 FOR UPDATE SKIP LOCKED`;
    const rows = (await client.query(selectQ, [batch])).rows;

    const results = [];
    for (const row of rows) {
      try {
        const resp = await fetch(hook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: row.payload
        });
        if (resp.ok) {
          await client.query('UPDATE realtime_events SET delivered = true, delivered_at = NOW() WHERE id = $1', [row.id]);
          results.push({ id: row.id, ok: true });
        } else {
          const text = await resp.text().catch(()=>'<no-body>');
          results.push({ id: row.id, ok: false, status: resp.status, body: text });
        }
      } catch (err) {
        results.push({ id: row.id, ok: false, error: String(err) });
      }
    }
    await client.query('COMMIT');
    return results;
  } catch (err) {
    await client.query('ROLLBACK').catch(()=>{});
    throw err;
  } finally {
    client.release();
  }
}

export default {
  notifyTransactionEvent,
  notifyWalletUpdate,
  drainPendingEvents
};
