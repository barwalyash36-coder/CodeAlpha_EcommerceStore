const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getProducts,
  getAdminProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const IMAGE_URL_REGEX = /^(https?:\/\/|\/).+/i;

function validateImagesArray(images) {
  if (!Array.isArray(images) || images.length === 0) {
    throw new Error('Images must be a non-empty array of valid URLs or paths');
  }
  const allValid = images.every(
    (url) => typeof url === 'string' && IMAGE_URL_REGEX.test(url.trim())
  );
  if (!allValid) {
    throw new Error('Every image entry must be a valid http(s) URL or / path');
  }
  return true;
}

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid product ID'),
];

const listQueryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be an integer greater than or equal to 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50'),
  query('sort')
    .optional()
    .isIn(['price_asc', 'price_desc', 'newest'])
    .withMessage('Sort must be price_asc, price_desc, or newest'),
  query('featured')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('Featured filter must be true or false'),
  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('isActive filter must be true or false'),
];

const createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 160 })
    .withMessage('Product name cannot exceed 160 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ max: 4000 })
    .withMessage('Product description cannot exceed 4000 characters'),
  body('price')
    .notEmpty()
    .withMessage('Product price is required')
    .isFloat({ gt: 0 })
    .withMessage('Product price must be greater than 0'),
  body('category').trim().notEmpty().withMessage('Product category is required'),
  body('images').custom(validateImagesArray),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Product stock must be a non-negative whole number'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

const updateProductValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product name cannot be empty')
    .isLength({ max: 160 })
    .withMessage('Product name cannot exceed 160 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product description cannot be empty')
    .isLength({ max: 4000 })
    .withMessage('Product description cannot exceed 4000 characters'),
  body('price')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Product price must be greater than 0'),
  body('category')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product category cannot be empty'),
  body('images').optional().custom(validateImagesArray),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Product stock must be a non-negative whole number'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

// Public routes (/admin declared before /:id to avoid route parameter conflict)
router.get('/', listQueryValidation, validateRequest, getProducts);
router.get('/admin', protect, adminOnly, listQueryValidation, validateRequest, getAdminProducts);
router.get('/:id', idParamValidation, validateRequest, getProductById);

// Admin-only mutation routes
router.post('/', protect, adminOnly, createProductValidation, validateRequest, createProduct);
router.put(
  '/:id',
  protect,
  adminOnly,
  idParamValidation,
  updateProductValidation,
  validateRequest,
  updateProduct
);
router.delete('/:id', protect, adminOnly, idParamValidation, validateRequest, deleteProduct);

module.exports = router;
