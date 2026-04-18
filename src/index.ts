import { createApp } from './app.js';
import { closeDatabase, initDatabase } from './config/db.js';
import { config } from './config/index.js';

const app = createApp();

const startServer = async (): Promise<void> => {
  try {
    if (!config.databaseUrl) {
      throw new Error(
        'DATABASE_URL is missing. Copy .env.example to .env and set your database connection string.'
      );
    }

    await initDatabase();
    console.log('Database connected');

    app.listen(config.port, () => {
      console.log(`Finance API Server running on http://localhost:${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
      console.log(`Health Check: http://localhost:${config.port}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  closeDatabase();
  process.exit(0);
});

void startServer();
