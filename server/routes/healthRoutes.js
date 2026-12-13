const express = require('express');
const { getDatabaseStatus } = require('../config/db');

const router = express.Router();

/**
 * GET /api/health
 * Reports Express server status and MongoDB connection state.
 */
router.get('/', (req, res) => {
  const database = getDatabaseStatus();
  const isHealthy = database.connected;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? 'CodeAlpha E-commerce Store API and MongoDB are healthy'
      : 'API server is running, but MongoDB is not connected',
    server: {
      status: 'running',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    database,
  });
});

module.exports = router;
