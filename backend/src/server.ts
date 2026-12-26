import app from './app';
import { closePool, getPool } from './config/db';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  try {
    await getPool();
    const dbTarget = env.db.instanceName
      ? `${env.db.server}\\${env.db.instanceName}`
      : `${env.db.server}:${env.db.port ?? 1433}`;
    console.log(`[DB] Connected to SQL Server (${dbTarget}/${env.db.database})`);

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
