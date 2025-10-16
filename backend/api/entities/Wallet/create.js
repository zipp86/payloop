import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const { user_id, balance, qr_token, status, wallet_type } = req.body;

  const rows = await query(
    'INSERT INTO wallets (user_id, balance, qr_token, status, wallet_type) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [user_id, balance, qr_token, status, wallet_type]
  );
  res.json(rows[0]);
});

export default router;
