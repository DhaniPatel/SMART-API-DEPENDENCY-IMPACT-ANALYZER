import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env, validateEnvironment } from './config/env.js';

async function startServer() {
  validateEnvironment();
  await connectDatabase();

  app.listen(env.port, () => {
    console.info(`API server is listening on port ${env.port}.`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the API server.', error);
  process.exit(1);
});
