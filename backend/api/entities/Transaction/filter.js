import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const { payer_wallet_id, payee_wallet_id } = req.body || {};

  const rows = await query(
    `SELECT * FROM transactions
     WHERE payer_wallet_id=$1 OR payee_wallet_id=$2
     ORDER BY created_at DESC LIMIT 20`,
    [payer_wallet_id, payee_wallet_id]
  );
  res.json(rows);
});

export default router;
