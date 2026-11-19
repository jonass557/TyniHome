import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getAllCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ order: 1, createdAt: -1 }).lean();

    // Compute live product count for each category
    const categoryIds = categories.map((c) => c._id);
    const counts = await Product.aggregate([
      { $match: { category: { $in: categoryIds }, isPublished: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    counts.forEach((item) => {
      countMap[item._id.toString()] = item.count;
    });

    const categoriesWithCount = categories.map((cat) => ({
      ...cat,
      productCount: countMap[cat._id.toString()] || 0,
    }));

    return res.json({ success: true, count: categoriesWithCount.length, data: categoriesWithCount });
  } catch (error) {
    next(error);
  }
}

export async function getCategoryBySlug(req, res, next) {
  try {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const products = await Product.find({ category: category._id, isPublished: true });

    return res.json({
      success: true,
      category,
      products,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description, image, order } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existing = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A category with this name or slug already exists' });
    }

    const category = await Category.create({
      name,
      slug,
      description: description || '',
      image: image || '',
      order: order || 0,
    });

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'CREATE_CATEGORY',
        targetType: 'Category',
        targetId: category._id.toString(),
        details: `Created category: ${name}`,
      });
    }

    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { name, description, image, order } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (name) {
      category.name = name;
      category.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (order !== undefined) category.order = order;

    await category.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'UPDATE_CATEGORY',
        targetType: 'Category',
        targetId: category._id.toString(),
        details: `Updated category: ${category.name}`,
      });
    }

    return res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Check if any product is assigned to this category
    const productsInCat = await Product.countDocuments({ category: category._id });
    if (productsInCat > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. ${productsInCat} products are currently assigned to it. Please reassign them first.`,
      });
    }

    await category.deleteOne();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'DELETE_CATEGORY',
        targetType: 'Category',
        targetId: req.params.id,
        details: `Deleted category: ${category.name}`,
      });
    }

    return res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
}
