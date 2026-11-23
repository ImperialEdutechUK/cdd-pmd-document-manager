import pg from "pg";
import { randomUUID } from "node:crypto";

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

const rows = [
  ["NCFE CACHE Level 5 Adult Care", "Unit 5", "https://example.sharepoint.com/unit-5", "2026-08-11", "NORMAL", "PMD User 1", "CDD User 1", "FORMATTING"],
  ["NCFE CACHE Level 5 Adult Care", "Unit 6", "https://example.sharepoint.com/unit-6", "2026-08-14", "NORMAL", "PMD User 1", null, "RECEIVED"],
  ["NCFE CACHE Level 2 Understanding Autism", "Unit 1", "https://example.sharepoint.com/autism-unit-1", "2026-08-10", "URGENT", "PMD User 2", "CDD User 2", "QA_REVIEW"],
];

try {
  await client.connect();
  for (const row of rows) {
    await client.query(
      `INSERT INTO requests
       (id, qualification, unit_title, source_link, expected_date, priority, pmd_owner, assigned_to, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [randomUUID(), ...row],
    );
  }
  console.log("Demo requests added.");
} finally {
  await client.end();
}
