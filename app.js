/**
 * Express app setup: middleware and route mounting.
 */

const express = require('express');
const supplierRoutes = require('./routes/supplierRoutes');

const app = express();

// JSON body parser
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// API routes
app.use('/api', supplierRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ 
    status : false,
    message: 'Internal server error' });
});

module.exports = app;