import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const { business_name, wallet_id, terminal_id, auto_onboarded, owner_email, status } = req.body;

  const rows = await query(
    `INSERT INTO merchants (business_name, wallet_id, terminal_id, auto_onboarded, owner_email, status)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [business_name, wallet_id, terminal_id, auto_onboarded, owner_email, status]
  );
  res.json(rows[0]);
});

export default router;
