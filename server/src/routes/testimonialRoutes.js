import express from 'express';
import {
  getPublicTestimonials,
  getAllTestimonialsAdmin,
  createTestimonial,
  updateTestimonial,
  togglePublishTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public: Only published testimonials
router.get('/public', getPublicTestimonials);

// Admin: Manage all testimonials
router.get('/', protectAdmin, getAllTestimonialsAdmin);
router.post('/', protectAdmin, createTestimonial);
router.put('/:id', protectAdmin, updateTestimonial);
router.patch('/:id/toggle-publish', protectAdmin, togglePublishTestimonial);
router.delete('/:id', protectAdmin, deleteTestimonial);

export default router;
