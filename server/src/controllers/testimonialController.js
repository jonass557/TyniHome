import { Review } from '../models/Review.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getPublicTestimonials(req, res, next) {
  try {
    const testimonials = await Review.find({ isPublished: true })
      .sort({ order: 1, publicationDate: -1 })
      .lean();

    return res.json({ success: true, count: testimonials.length, data: testimonials });
  } catch (error) {
    next(error);
  }
}

export async function getAllTestimonialsAdmin(req, res, next) {
  try {
    const testimonials = await Review.find().sort({ order: 1, createdAt: -1 });
    return res.json({ success: true, count: testimonials.length, data: testimonials });
  } catch (error) {
    next(error);
  }
}

export async function createTestimonial(req, res, next) {
  try {
    const { customerName, customerLocation, customerRole, customerPhoto, reviewText, starRating, publicationDate, isPublished, order } = req.body;

    if (!customerName || !reviewText) {
      return res.status(400).json({ success: false, message: 'Customer name and review text are required' });
    }

    const testimonial = await Review.create({
      customerName,
      customerLocation: customerLocation || 'United Kingdom',
      customerRole: customerRole || 'Verified Client',
      customerPhoto: customerPhoto || '',
      reviewText,
      starRating: Math.min(Math.max(parseInt(starRating || 5, 10), 1), 5),
      publicationDate: publicationDate ? new Date(publicationDate) : new Date(),
      isPublished: isPublished !== undefined ? isPublished : true,
      order: order || 0,
    });

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'CREATE_TESTIMONIAL',
        targetType: 'Review',
        targetId: testimonial._id.toString(),
        details: `Created testimonial for client: ${customerName}`,
      });
    }

    return res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
}

export async function updateTestimonial(req, res, next) {
  try {
    const testimonial = await Review.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    const fields = ['customerName', 'customerLocation', 'customerRole', 'customerPhoto', 'reviewText', 'starRating', 'publicationDate', 'isPublished', 'order'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        testimonial[field] = req.body[field];
      }
    });

    await testimonial.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'UPDATE_TESTIMONIAL',
        targetType: 'Review',
        targetId: testimonial._id.toString(),
        details: `Updated testimonial for client: ${testimonial.customerName}`,
      });
    }

    return res.json({ success: true, data: testimonial });
  } catch (error) {
    next(error);
  }
}

export async function togglePublishTestimonial(req, res, next) {
  try {
    const testimonial = await Review.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    testimonial.isPublished = !testimonial.isPublished;
    await testimonial.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'TOGGLE_PUBLISH_TESTIMONIAL',
        targetType: 'Review',
        targetId: testimonial._id.toString(),
        details: `${testimonial.isPublished ? 'Published' : 'Unpublished'} testimonial for ${testimonial.customerName}`,
      });
    }

    return res.json({
      success: true,
      message: `Testimonial ${testimonial.isPublished ? 'published' : 'unpublished'} successfully`,
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTestimonial(req, res, next) {
  try {
    const testimonial = await Review.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    await testimonial.deleteOne();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'DELETE_TESTIMONIAL',
        targetType: 'Review',
        targetId: req.params.id,
        details: `Deleted testimonial for client: ${testimonial.customerName}`,
      });
    }

    return res.json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (error) {
    next(error);
  }
}
