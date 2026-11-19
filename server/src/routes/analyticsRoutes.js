import express from 'express';
import { getDashboardOverview, getAuditAndEmailLogs } from '../controllers/analyticsController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/overview', protectAdmin, getDashboardOverview);
router.get('/logs', protectAdmin, getAuditAndEmailLogs);

export default router;
