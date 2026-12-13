const express = require('express');
const { body, param, query } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

const idParamValidation = [param('id').isMongoId().withMessage('Invalid order ID')];

const createOrderValidation = [
  body('shippingAddress')
    .isObject()
    .withMessage('Shipping address object is required'),
  body('shippingAddress.fullName')
    .trim()
    .notEmpty()
    .withMessage('Recipient full name is required'),
  body('shippingAddress.phone')
    .trim()
    .notEmpty()
    .withMessage('Contact phone number is required'),
  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  body('shippingAddress.postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required'),
  body('shippingAddress.country')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Country cannot be empty'),
  body('paymentMethod')
    .optional()
    .isIn(['COD'])
    .withMessage('Payment method must be COD'),
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be an integer greater than or equal to 1'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be an integer between 1 and 50'),
];

const adminOrderQueryValidation = [
  ...paginationValidation,
  query('status')
    .optional()
    .isIn(['processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Status must be processing, shipped, delivered, or cancelled'),
  query('paymentStatus')
    .optional()
    .isIn(['pending', 'paid', 'failed'])
    .withMessage('Payment status must be pending, paid, or failed'),
];

const updateStatusValidation = [
  ...idParamValidation,
  body('orderStatus')
    .optional()
    .isIn(['processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Order status must be processing, shipped, delivered, or cancelled'),
  body('paymentStatus')
    .optional()
    .isIn(['pending', 'paid', 'failed'])
    .withMessage('Payment status must be pending, paid, or failed'),
];

// All order routes require authenticated user
router.use(protect);

// Customer & shared routes (/my-orders declared before /:id)
router.post('/', createOrderValidation, validateRequest, createOrder);
router.get('/my-orders', paginationValidation, validateRequest, getMyOrders);
router.get('/', adminOnly, adminOrderQueryValidation, validateRequest, getAllOrders);
router.get('/:id', idParamValidation, validateRequest, getOrderById);
router.put('/:id/cancel', idParamValidation, validateRequest, cancelMyOrder);
router.put('/:id/status', adminOnly, updateStatusValidation, validateRequest, updateOrderStatus);

module.exports = router;
