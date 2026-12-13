const Cart = require('../models/Cart');
const Product = require('../models/Product');

function emptyCartPayload() {
  return {
    items: [],
    itemCount: 0,
    subtotal: 0,
    shippingPrice: 0,
    total: 0,
    warnings: [],
  };
}

/**
 * Populates product details from MongoDB and computes live totals and availability warnings.
 */
async function buildCartResponse(cart) {
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return emptyCartPayload();
  }

  await cart.populate('items.product', 'name price images stock category isActive');

  const items = [];
  const warnings = [];
  let itemCount = 0;
  let subtotal = 0;

  for (const entry of cart.items) {
    const product = entry.product;

    if (!product) {
      warnings.push('A product previously in your cart is no longer available.');
      continue;
    }

    const isAvailable = Boolean(product.isActive && product.stock > 0);
    const exceedsStock = Boolean(product.isActive && product.stock > 0 && entry.quantity > product.stock);

    if (!product.isActive) {
      warnings.push(`${product.name} is no longer available.`);
    } else if (product.stock <= 0) {
      warnings.push(`${product.name} is currently out of stock.`);
    } else if (exceedsStock) {
      warnings.push(
        `Only ${product.stock} unit(s) of ${product.name} available (in cart: ${entry.quantity}).`
      );
    }

    const lineTotal = isAvailable
      ? Number((product.price * entry.quantity).toFixed(2))
      : 0;

    if (isAvailable) {
      itemCount += entry.quantity;
      subtotal += lineTotal;
    }

    items.push({
      product: product._id,
      name: product.name,
      category: product.category,
      image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
      price: product.price,
      stock: product.stock,
      quantity: entry.quantity,
      available: isAvailable,
      exceedsStock,
      lineTotal,
    });
  }

  const roundedSubtotal = Number(subtotal.toFixed(2));
  const shippingPrice = 0;

  return {
    items,
    itemCount,
    subtotal: roundedSubtotal,
    shippingPrice,
    total: Number((roundedSubtotal + shippingPrice).toFixed(2)),
    warnings,
  };
}

/**
 * GET /api/cart
 * Returns the authenticated user's cart with dynamically calculated totals.
 */
async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    const data = await buildCartResponse(cart);

    return res.status(200).json({
      success: true,
      cart: data,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/cart
 * Adds a product (or increments its quantity) in the authenticated user's cart.
 */
async function addToCart(req, res, next) {
  try {
    const { productId } = req.body;
    const quantity = req.body.quantity !== undefined ? Number(req.body.quantity) : 1;

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      const error = new Error('Product not found or unavailable');
      error.statusCode = 404;
      return next(error);
    }

    if (product.stock <= 0) {
      const error = new Error(`${product.name} is currently out of stock`);
      error.statusCode = 400;
      return next(error);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === product._id.toString()
    );
    const nextQuantity = (existingItem ? existingItem.quantity : 0) + quantity;

    if (nextQuantity > product.stock) {
      const error = new Error(
        `Insufficient stock for ${product.name}. Only ${product.stock} unit(s) available`
      );
      error.statusCode = 400;
      return next(error);
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      cart.items.push({ product: product._id, quantity });
    }

    await cart.save();
    const data = await buildCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Product added to cart',
      cart: data,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/cart/:productId
 * Updates the quantity of an item in the authenticated user's cart.
 */
async function updateCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      const error = new Error('Product not found or unavailable');
      error.statusCode = 404;
      return next(error);
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      const error = new Error('Product not found in cart');
      error.statusCode = 404;
      return next(error);
    }

    const existingItem = cart.items.find((item) => item.product.toString() === productId);
    if (!existingItem) {
      const error = new Error('Product not found in cart');
      error.statusCode = 404;
      return next(error);
    }

    if (quantity > product.stock) {
      const error = new Error(
        `Insufficient stock for ${product.name}. Only ${product.stock} unit(s) available`
      );
      error.statusCode = 400;
      return next(error);
    }

    existingItem.quantity = quantity;
    await cart.save();
    const data = await buildCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Cart item updated',
      cart: data,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/cart/:productId
 * Removes a single product from the authenticated user's cart.
 */
async function removeCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      const error = new Error('Product not found in cart');
      error.statusCode = 404;
      return next(error);
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);

    if (cart.items.length === initialLength) {
      const error = new Error('Product not found in cart');
      error.statusCode = 404;
      return next(error);
    }

    await cart.save();
    const data = await buildCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      cart: data,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/cart
 * Clears all items from the authenticated user's cart.
 */
async function clearCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart && cart.items.length > 0) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Cart cleared',
      cart: emptyCartPayload(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
