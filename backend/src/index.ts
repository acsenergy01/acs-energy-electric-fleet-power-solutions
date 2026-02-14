import app from './app.js';
import { config } from './config/index.js';

const server = app.listen(config.port, () => {
  console.log(`ACS Energy API running at http://localhost:${config.port}`);
  console.log(`  Health: http://localhost:${config.port}/health`);
  console.log(`  API base: http://localhost:${config.port}/api`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
