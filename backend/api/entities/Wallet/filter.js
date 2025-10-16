import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const { user_id, qr_token } = req.body || {};

  let sql = 'SELECT * FROM wallets WHERE 1=1';
  const params = [];
  if (user_id) {
    params.push(user_id);
    sql += ` AND user_id = $${params.length}`;
  }
  if (qr_token) {
    params.push(qr_token);
    sql += ` AND qr_token = $${params.length}`;
  }

  const rows = await query(sql, params);
  res.json(rows);
});

export default router;
