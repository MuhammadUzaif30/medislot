import { createApp } from './app.js';
import { connectDb, disconnectDb } from './utils/db.js';
import { cloudinaryEnabled, env } from './utils/env.js';

try {
  await connectDb();
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  console.error('Is it running? Start it with: docker compose up -d');
  process.exit(1);
}

const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error(`Could not start the API on port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`MediSlot API on http://localhost:${env.PORT}`);
  console.log(`Image storage: ${cloudinaryEnabled ? 'Cloudinary' : 'local disk'}`);
});

function shutdown() {
  server.close(async () => {
    await disconnectDb();
    process.exit(0);
  });
  server.closeIdleConnections();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
