import fs from "node:fs/promises";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const client = new Client({
  connectionString,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

try {
  await client.connect();
  const sql = await fs.readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
  await client.query(sql);
  console.log("Database schema created/verified successfully.");
} finally {
  await client.end();
}
