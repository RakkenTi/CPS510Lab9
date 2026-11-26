import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import oracledb from 'oracledb';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });

export type Row = Record<string, unknown>;

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
};

export const hasDbConfig = Boolean(dbConfig.user && dbConfig.password && dbConfig.connectString);

let poolPromise: Promise<oracledb.Pool> | null = null;

function createPool(): Promise<oracledb.Pool> {
  if (!hasDbConfig) {
    return Promise.reject(
      new Error(
        'Oracle credentials are missing. Copy server/.env.example to server/.env and set ' +
          'DB_USER, DB_PASSWORD and DB_CONNECT_STRING.',
      ),
    );
  }

  return oracledb.createPool({
    ...dbConfig,
    poolMin: 0,
    poolMax: 4,
    poolTimeout: 60,
    connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 15),
  });
}

export function getPool(): Promise<oracledb.Pool> {
  if (!poolPromise) {
    poolPromise = createPool().catch((error: unknown) => {
      poolPromise = null;
      throw error;
    });
  }
  return poolPromise;
}

export async function execute(
  sql: string,
  binds: oracledb.BindParameters = {},
  options: oracledb.ExecuteOptions = {},
): Promise<oracledb.Result<Row>> {
  const pool = await getPool();
  const connection = await pool.getConnection();
  try {
    return await connection.execute<Row>(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      ...options,
    });
  } finally {
    await connection.close();
  }
}

export async function withConnection<T>(
  work: (connection: oracledb.Connection) => Promise<T>,
): Promise<T> {
  const pool = await getPool();
  const connection = await pool.getConnection();
  try {
    return await work(connection);
  } finally {
    await connection.close();
  }
}

export async function closePool(): Promise<void> {
  if (!poolPromise) return;
  try {
    const pool = await poolPromise;
    await pool.close(10);
  } catch {
    // nothing to shut down
  } finally {
    poolPromise = null;
  }
}

export function formatDate(value: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function plainRow(row: Row): Row {
  const out: Row = {};
  for (const [key, value] of Object.entries(row)) {
    out[key] = value instanceof Date ? formatDate(value) : value;
  }
  return out;
}
