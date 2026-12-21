/**
 * Entry point: starts the Express server.
 */

const app = require('./app');
const { pool } = require('./helpers/helper');

const PORT = parseInt(process.env.PORT || '3000', 10);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing pool and server...');
  pool.end();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing pool and server...');
  pool.end();
  process.exit(0);
});