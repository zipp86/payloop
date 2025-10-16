import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const {
    transaction_id,
    type,
    payer_wallet_id,
    payee_wallet_id,
    amount,
    status,
    merchant_name,
    user_name,
    description,
  } = req.body;

  const rows = await query(
    `INSERT INTO transactions
     (transaction_id, type, payer_wallet_id, payee_wallet_id, amount, status, merchant_name, user_name, description)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [
      transaction_id,
      type,
      payer_wallet_id,
      payee_wallet_id,
      amount,
      status,
      merchant_name,
      user_name,
      description,
    ]
  );
  res.json(rows[0]);
});

export default router;
