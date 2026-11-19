import express from 'express';
import {
  getPublicProducts,
  getProductBySlugOrId,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  togglePublishProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public
router.get('/', getPublicProducts);
router.get('/:identifier', getProductBySlugOrId);

// Admin
router.get('/admin/all', protectAdmin, getAllProductsAdmin);
router.post('/', protectAdmin, createProduct);
router.put('/:id', protectAdmin, updateProduct);
router.patch('/:id/toggle-publish', protectAdmin, togglePublishProduct);
router.delete('/:id', protectAdmin, deleteProduct);

export default router;
