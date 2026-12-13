const User = require('../models/User');
const { verifyToken } = require('../utils/generateToken');

/**
 * Verifies the Authorization Bearer JWT and attaches the authenticated user to req.user.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Authentication required: missing Bearer token');
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      const error = new Error('Authentication required: invalid authorization header');
      error.statusCode = 401;
      return next(error);
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (jwtError) {
      const message =
        jwtError.name === 'TokenExpiredError'
          ? 'Session expired. Please sign in again'
          : 'Invalid authentication token';
      const error = new Error(message);
      error.statusCode = 401;
      return next(error);
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      const error = new Error('Authenticated user no longer exists');
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Restricts route access to users with the 'admin' role.
 * Must be placed after `protect`.
 */
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    const error = new Error('Access denied: administrator privileges required');
    error.statusCode = 403;
    return next(error);
  }
  return next();
}

module.exports = {
  protect,
  adminOnly,
};
