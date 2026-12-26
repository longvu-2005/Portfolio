import sql, { config as SqlConfig, ConnectionPool } from 'mssql';
import { env } from './env';

const sqlConfig: SqlConfig = {
  server: env.db.server,
  ...(env.db.port && !env.db.instanceName ? { port: env.db.port } : {}),
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  options: {
    encrypt: env.db.encrypt,
    trustServerCertificate: env.db.trustServerCertificate,
    ...(env.db.instanceName ? { instanceName: env.db.instanceName } : {}),
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool: ConnectionPool | null = null;

/**
 * Returns a shared SQL Server ConnectionPool instance.
 */
export async function getPool(): Promise<ConnectionPool> {
  if (pool && pool.connected) {
    return pool;
  }
  pool = await new sql.ConnectionPool(sqlConfig).connect();
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.close();
    pool = null;
  }
}

export { sql };
