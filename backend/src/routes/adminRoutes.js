import express from 'express';
import { db } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// GET /api/admin/stats - System statistics and health
router.get('/stats', authenticateToken, requireAdmin, (req, res) => {
  try {
    const stats = db.getStats();
    return res.json({
      success: true,
      stats: {
        ...stats,
        systemStatus: 'healthy',
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve system statistics.' });
  }
});

export default router;
