import "server-only";
import pg from "pg";

const { Pool } = pg;

declare global {
  // eslint-disable-next-line no-var
  var __pmdCddPool: pg.Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  });
}

export const db = global.__pmdCddPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  global.__pmdCddPool = db;
}
