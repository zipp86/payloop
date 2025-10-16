import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/:id', verifyAuth, async (req, res) => {
  const { id } = req.params;
  const { balance } = req.body;

  const rows = await query('UPDATE wallets SET balance=$1 WHERE id=$2 RETURNING *', [balance, id]);
  res.json(rows[0]);
});

export default router;
