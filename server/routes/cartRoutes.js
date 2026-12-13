const express = require('express');
const { body, param } = require('express-validator');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const addToCartValidation = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be a whole number of at least 1'),
];

const updateCartItemValidation = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a whole number of at least 1'),
];

const productIdParamValidation = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
];

// All cart routes require authenticated user
router.use(protect);

router.get('/', getCart);
router.post('/', addToCartValidation, validateRequest, addToCart);
router.put('/:productId', updateCartItemValidation, validateRequest, updateCartItem);
router.delete('/:productId', productIdParamValidation, validateRequest, removeCartItem);
router.delete('/', clearCart);

module.exports = router;
