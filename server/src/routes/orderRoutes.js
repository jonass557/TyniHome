import express from 'express';
import {
  submitOrder,
  trackOrder,
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updateOrderStatus,
  addInternalNote,
  recordManualPayment,
  retryOrderEmail,
  exportOrdersCSV,
} from '../controllers/orderController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public Order Submission & Tracking
router.post('/submit', submitOrder);
router.post('/track', trackOrder);

// Admin Order Management
router.get('/', protectAdmin, getAllOrdersAdmin);
router.get('/export/csv', protectAdmin, exportOrdersCSV);
router.get('/:idOrRef', protectAdmin, getOrderDetailsAdmin);
router.patch('/:id/status', protectAdmin, updateOrderStatus);
router.post('/:id/notes', protectAdmin, addInternalNote);
router.post('/:id/payments', protectAdmin, recordManualPayment);
router.post('/:id/retry-email', protectAdmin, retryOrderEmail);

export default router;
