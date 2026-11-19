import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { AuditLog } from '../models/AuditLog.js';

export async function getPublicProducts(req, res, next) {
  try {
    const {
      search,
      category,
      sort = 'newest',
      page = 1,
      limit = 12,
      featured,
    } = req.query;

    const query = { isPublished: true };

    // Search filter (name, shortDescription)
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { shortDescription: searchRegex }];
    }

    // Category filter (accepts categoryId or slug)
    if (category && category !== 'all') {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          query.category = catDoc._id;
        }
      }
    }

    if (featured === 'true') {
      query.featured = true;
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOptions = { price: 1 };
    } else if (sort === 'price_desc') {
      sortOptions = { price: -1 };
    } else if (sort === 'name_asc') {
      sortOptions = { name: 1 };
    } else if (sort === 'newest') {
      sortOptions = { createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    return res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlugOrId(req, res, next) {
  try {
    const { identifier } = req.params;
    let query;

    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      query = { _id: identifier };
    } else {
      query = { slug: identifier.toLowerCase() };
    }

    const product = await Product.findOne(query).populate('category', 'name slug description');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Don't expose unpublished products unless requested with admin token
    if (!product.isPublished && !req.admin) {
      return res.status(404).json({ success: false, message: 'Product is currently not available' });
    }

    // Also fetch related products from same category
    const relatedProducts = await Product.find({
      category: product.category?._id,
      _id: { $ne: product._id },
      isPublished: true,
    })
      .limit(4)
      .select('name slug price promotionalPrice images availabilityStatus')
      .lean();

    return res.json({
      success: true,
      data: product,
      related: relatedProducts,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllProductsAdmin(req, res, next) {
  try {
    const { search, category, status } = req.query;
    const query = {};

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { shortDescription: searchRegex }];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (status === 'published') {
      query.isPublished = true;
    } else if (status === 'draft') {
      query.isPublished = false;
    }

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      name,
      shortDescription,
      description,
      price,
      promotionalPrice,
      category,
      images,
      specifications,
      availabilityStatus,
      stock,
      trackStock,
      isPublished,
      featured,
    } = req.body;

    if (!name || !shortDescription || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, short description, description, category, and price in GBP (£) are required',
      });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + `-${Date.now().toString(36)}`;

    const product = await Product.create({
      name,
      slug,
      shortDescription,
      description,
      price: parseFloat(price),
      promotionalPrice: promotionalPrice ? parseFloat(promotionalPrice) : null,
      category,
      images: Array.isArray(images) && images.length > 0 ? images : ['https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80'],
      specifications: Array.isArray(specifications) ? specifications : [],
      availabilityStatus: availabilityStatus || 'built_to_order',
      stock: parseInt(stock, 10) || 10,
      trackStock: Boolean(trackStock),
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      featured: Boolean(featured),
    });

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'CREATE_PRODUCT',
        targetType: 'Product',
        targetId: product._id.toString(),
        details: `Created product: ${product.name} (£${product.price})`,
      });
    }

    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const fields = [
      'name',
      'shortDescription',
      'description',
      'price',
      'promotionalPrice',
      'category',
      'images',
      'specifications',
      'availabilityStatus',
      'stock',
      'trackStock',
      'isPublished',
      'featured',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'price' || field === 'promotionalPrice') {
          product[field] = req.body[field] === '' || req.body[field] === null ? null : parseFloat(req.body[field]);
        } else {
          product[field] = req.body[field];
        }
      }
    });

    await product.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'UPDATE_PRODUCT',
        targetType: 'Product',
        targetId: product._id.toString(),
        details: `Updated product: ${product.name}`,
      });
    }

    return res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function togglePublishProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.isPublished = !product.isPublished;
    await product.save();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'TOGGLE_PUBLISH_PRODUCT',
        targetType: 'Product',
        targetId: product._id.toString(),
        details: `${product.isPublished ? 'Published' : 'Unpublished'} product: ${product.name}`,
      });
    }

    return res.json({
      success: true,
      message: `Product ${product.isPublished ? 'published' : 'unpublished'} successfully`,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.deleteOne();

    if (req.admin) {
      await AuditLog.create({
        adminEmail: req.admin.email,
        action: 'DELETE_PRODUCT',
        targetType: 'Product',
        targetId: req.params.id,
        details: `Deleted product: ${product.name}`,
      });
    }

    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
}
