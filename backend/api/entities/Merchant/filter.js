import express from 'express';
import { query } from '../../../lib/db.js';
import { verifyAuth } from '../../../lib/auth.js';

const router = express.Router();

router.post('/', verifyAuth, async (req, res) => {
  const { owner_email } = req.body;
  const rows = await query('SELECT * FROM merchants WHERE owner_email=$1', [owner_email]);
  res.json(rows);
});

export default router;
