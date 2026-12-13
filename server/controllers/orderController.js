const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { generateOrderNumber } = require('../utils/generateOrderNumber');

const ALLOWED_STATUS_TRANSITIONS = {
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildShippingAddress(input = {}) {
  return {
    fullName: String(input.fullName || '').trim(),
    phone: String(input.phone || '').trim(),
    street: String(input.street || '').trim(),
    city: String(input.city || '').trim(),
    state: String(input.state || '').trim(),
    postalCode: String(input.postalCode || '').trim(),
    country: input.country ? String(input.country).trim() : 'India',
  };
}

async function restoreOrderStock(orderItems, session) {
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } },
      { session }
    );
  }
}

/**
 * POST /api/orders
 * Creates an order from the authenticated user's cart inside a MongoDB transaction.
 */
async function createOrder(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const rawKey = req.get('Idempotency-Key');
    const idempotencyKey = rawKey && rawKey.trim() ? rawKey.trim() : undefined;
    const shippingAddress = buildShippingAddress(req.body.shippingAddress);
    const paymentMethod = req.body.paymentMethod || 'COD';

    let createdOrder = null;
    let isDuplicate = false;

    await session.withTransaction(async () => {
      if (idempotencyKey) {
        const existing = await Order.findOne({
          user: req.user._id,
          idempotencyKey,
        }).session(session);

        if (existing) {
          createdOrder = existing;
          isDuplicate = true;
          return;
        }
      }

      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
        throw createHttpError('Your cart is empty', 400);
      }

      const productIds = cart.items.map((item) => item.product);
      const products = await Product.find({ _id: { $in: productIds } }).session(session);
      const productMap = new Map(products.map((p) => [p._id.toString(), p]));

      const orderItems = [];
      let itemsPrice = 0;

      for (const cartItem of cart.items) {
        const product = productMap.get(cartItem.product.toString());

        if (!product || !product.isActive) {
          throw createHttpError(
            `${product ? product.name : 'One or more products'} is no longer available`,
            400
          );
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: cartItem.quantity },
          },
          { $inc: { stock: -cartItem.quantity } },
          { session, returnDocument: 'after' }
        );

        if (!updatedProduct) {
          throw createHttpError(
            `Insufficient stock for ${product.name}. Only ${product.stock} unit(s) available`,
            400
          );
        }

        const lineTotal = Number((product.price * cartItem.quantity).toFixed(2));
        itemsPrice += lineTotal;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
          quantity: cartItem.quantity,
          price: product.price,
        });
      }

      const roundedItemsPrice = Number(itemsPrice.toFixed(2));
      const shippingPrice = 0;
      const totalPrice = Number((roundedItemsPrice + shippingPrice).toFixed(2));

      const orderPayload = {
        orderNumber: generateOrderNumber(),
        user: req.user._id,
        orderItems,
        shippingAddress,
        paymentMethod,
        paymentStatus: 'pending',
        itemsPrice: roundedItemsPrice,
        shippingPrice,
        totalPrice,
        orderStatus: 'processing',
      };

      if (idempotencyKey) {
        orderPayload.idempotencyKey = idempotencyKey;
      }

      const [orderDoc] = await Order.create([orderPayload], { session });

      cart.items = [];
      await cart.save({ session });

      createdOrder = orderDoc;
    });

    if (isDuplicate) {
      return res.status(200).json({
        success: true,
        message: 'Order already created',
        order: createdOrder,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: createdOrder,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

/**
 * GET /api/orders/my-orders
 * Returns paginated order history for the authenticated customer.
 */
async function getMyOrders(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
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
 * GET /api/orders/:id
 * Returns order details if requested by the order owner or an administrator.
 */
async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email role');
    if (!order) {
      return next(createHttpError('Order not found', 404));
    }

    const isOwner = order.user && order.user._id.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return next(createHttpError('Access denied: you are not authorized to view this order', 403));
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/orders/:id/cancel
 * Allows order owner to cancel their order only while in 'processing' status and restores stock atomically.
 */
async function cancelMyOrder(req, res, next) {
  const session = await mongoose.startSession();

  try {
    let updatedOrder = null;

    await session.withTransaction(async () => {
      const existing = await Order.findById(req.params.id).session(session);
      if (!existing) {
        throw createHttpError('Order not found', 404);
      }

      if (!existing.user.equals(req.user._id)) {
        throw createHttpError('Access denied: you are not authorized to cancel this order', 403);
      }

      if (existing.orderStatus !== 'processing') {
        throw createHttpError(
          `Orders with status "${existing.orderStatus}" cannot be cancelled`,
          400
        );
      }

      updatedOrder = await Order.findOneAndUpdate(
        { _id: existing._id, orderStatus: 'processing' },
        { $set: { orderStatus: 'cancelled' } },
        { session, returnDocument: 'after' }
      );

      if (!updatedOrder) {
        throw createHttpError('Order status changed concurrently; cancellation aborted', 409);
      }

      await restoreOrderStock(updatedOrder.orderItems, session);
    });

    return res.status(200).json({
      success: true,
      message: 'Order cancelled and stock restored',
      order: updatedOrder,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

/**
 * GET /api/orders
 * Admin endpoint to list all orders with filtering and pagination.
 */
async function getAllOrders(req, res, next) {
  try {
    const filter = {};

    if (req.query.status) {
      filter.orderStatus = req.query.status;
    }

    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }

    if (req.query.search && typeof req.query.search === 'string' && req.query.search.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
      filter.$or = [{ orderNumber: regex }, { 'shippingAddress.fullName': regex }];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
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
 * PUT /api/orders/:id/status
 * Admin endpoint to advance order status with transition validation and atomic stock restoration on cancel.
 */
async function updateOrderStatus(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const { orderStatus: nextStatus, paymentStatus: nextPaymentStatus } = req.body;
    let updatedOrder = null;

    await session.withTransaction(async () => {
      const existing = await Order.findById(req.params.id).session(session);
      if (!existing) {
        throw createHttpError('Order not found', 404);
      }

      const updates = {};

      if (nextStatus !== undefined) {
        const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.orderStatus] || [];
        if (!allowedNext.includes(nextStatus)) {
          throw createHttpError(
            `Invalid status transition from "${existing.orderStatus}" to "${nextStatus}"`,
            400
          );
        }
        updates.orderStatus = nextStatus;

        if (existing.paymentMethod === 'COD' && nextStatus === 'delivered' && !nextPaymentStatus) {
          updates.paymentStatus = 'paid';
        }
      }

      if (nextPaymentStatus !== undefined) {
        updates.paymentStatus = nextPaymentStatus;
      }

      if (Object.keys(updates).length === 0) {
        throw createHttpError('No valid status fields provided for update', 400);
      }

      updatedOrder = await Order.findOneAndUpdate(
        { _id: existing._id, orderStatus: existing.orderStatus },
        { $set: updates },
        { session, returnDocument: 'after', runValidators: true }
      );

      if (!updatedOrder) {
        throw createHttpError('Order status changed concurrently; please retry', 409);
      }

      if (nextStatus === 'cancelled') {
        await restoreOrderStock(updatedOrder.orderItems, session);
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Order status updated',
      order: updatedOrder,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
};
