const crypto = require('crypto');

/**
 * Generates a unique, human-readable order number (e.g. CA-20261213-A1B2C3).
 */
function generateOrderNumber() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CA-${y}${m}${d}-${suffix}`;
}

module.exports = { generateOrderNumber };
