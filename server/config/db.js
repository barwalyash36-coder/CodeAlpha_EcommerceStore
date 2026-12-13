const dns = require('dns');
const mongoose = require('mongoose');

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

const PLACEHOLDER_MARKERS = ['<username>', '<password>', '<cluster>'];

function hasValidMongoUri(uri) {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_MARKERS.some((marker) => trimmed.includes(marker));
}

/**
 * Returns the current Mongoose connection status without exposing credentials.
 */
function getDatabaseStatus() {
  const { readyState, host, name } = mongoose.connection;
  return {
    connected: readyState === 1,
    state: READY_STATE_LABELS[readyState] || 'unknown',
    host: readyState === 1 ? host : null,
    database: readyState === 1 ? name : null,
  };
}

/**
 * Connects to MongoDB using process.env.MONGO_URI.
 * Exits gracefully if a configured connection fails at startup.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!hasValidMongoUri(uri)) {
    console.warn(
      'MongoDB warning: MONGO_URI is not configured in server/.env. Server started without a database connection.'
    );
    return { connected: false, reason: 'MONGO_URI not configured' };
  }

  try {
    let conn;
    try {
      conn = await mongoose.connect(uri.trim(), {
        serverSelectionTimeoutMS: 10000,
      });
    } catch (srvErr) {
      if (uri.trim().startsWith('mongodb+srv://') && srvErr.message.includes('querySrv')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        conn = await mongoose.connect(uri.trim(), {
          serverSelectionTimeoutMS: 10000,
        });
      } else {
        throw srvErr;
      }
    }

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB runtime error: ${err.message}`);
    });

    console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
    return { connected: true, host: conn.connection.host };
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
}

module.exports = {
  connectDB,
  getDatabaseStatus,
};
