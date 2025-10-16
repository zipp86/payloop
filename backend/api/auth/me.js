import express from 'express';
import { verifyAuth } from '../../lib/auth.js';

const router = express.Router();

router.get('/', verifyAuth, (req, res) => {
  res.json({
    email: req.user.email,
    full_name: req.user.name || 'User',
    role: req.user.role || 'user',
  });
});

export default router;
