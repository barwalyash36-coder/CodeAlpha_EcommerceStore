const User = require('../models/User');

/**
 * GET /api/users
 * Returns all registered users/customers without passwords (Admin only).
 */
async function getAllUsers(req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAllUsers };
