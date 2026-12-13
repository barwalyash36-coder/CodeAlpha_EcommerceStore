const Product = require('../models/Product');

const ALLOWED_FIELDS = [
  'name',
  'description',
  'price',
  'category',
  'images',
  'stock',
  'isFeatured',
  'isActive',
];

const SORT_MAP = {
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  newest: { createdAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickProductFields(body) {
  const picked = {};
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      picked[field] = body[field];
    }
  }
  return picked;
}

function buildProductQueryOptions(query, { includeInactive = false } = {}) {
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  } else if (query.isActive === 'true' || query.isActive === 'false') {
    filter.isActive = query.isActive === 'true';
  }

  if (query.category && typeof query.category === 'string' && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, 'i');
  }

  if (query.featured === 'true' || query.featured === 'false') {
    filter.isFeatured = query.featured === 'true';
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
    ];
  }

  const sort = SORT_MAP[query.sort] || SORT_MAP.newest;
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  return { filter, sort, page, limit, skip };
}

/**
 * GET /api/products
 * Public catalog listing (active products only) with search, filtering, sorting, and pagination.
 */
async function getProducts(req, res, next) {
  try {
    const { filter, sort, page, limit, skip } = buildProductQueryOptions(req.query, {
      includeInactive: false,
    });

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/products/admin
 * Admin catalog listing (includes inactive/soft-deleted products).
 */
async function getAdminProducts(req, res, next) {
  try {
    const { filter, sort, page, limit, skip } = buildProductQueryOptions(req.query, {
      includeInactive: true,
    });

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/products/:id
 * Public single active product retrieval.
 */
async function getProductById(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, isActive: true });
    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/products
 * Creates a new product (Admin only).
 */
async function createProduct(req, res, next) {
  try {
    const payload = pickProductFields(req.body);
    const product = await Product.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/products/:id
 * Updates an existing product (Admin only).
 */
async function updateProduct(req, res, next) {
  try {
    const updates = pickProductFields(req.body);
    if (Object.keys(updates).length === 0) {
      const error = new Error('No valid product fields provided for update');
      error.statusCode = 400;
      return next(error);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/products/:id
 * Soft-deletes a product by setting isActive: false (Admin only).
 */
async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { returnDocument: 'after' }
    );

    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
      product,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
