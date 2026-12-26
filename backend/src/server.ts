import app from './app';
import { closePool, testConnection } from './config/db';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  try {
    await testConnection();
    console.log('[DB] Connected to Supabase PostgreSQL');

    const server = app.listen(env.port, () => {
      console.log(`[Server] Running at http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      console.log('\n[Server] Shutting down gracefully...');
      server.close(async () => {
        await closePool();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[Startup Error] Failed to initialize server:', error);
    process.exit(1);
  }
}

bootstrap();
