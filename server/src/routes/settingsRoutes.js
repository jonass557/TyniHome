import express from 'express';
import {
  getStoreSettings,
  updateFinancialSettings,
  updateGeneralSettings,
  clearSeedData,
} from '../controllers/settingsController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public: Fetch settings (for frontend styling, store name, dynamic deposit % configuration, etc.)
router.get('/', getStoreSettings);

// Admin: Configure financial & general settings
router.put('/financial', protectAdmin, updateFinancialSettings);
router.put('/general', protectAdmin, updateGeneralSettings);
router.delete('/clear-seed', protectAdmin, clearSeedData);

export default router;
