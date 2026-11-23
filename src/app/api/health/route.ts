import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Columns the current code writes to. If any are missing, saves will fail
// until `npm run db:init` (or database/upgrade-existing-db.sql) is run
// against the SAME database as this deployment's DATABASE_URL.
const REQUIRED_REQUEST_COLUMNS = [
  "course_link",
  "unit_number",
  "special_notes",
  "tracker_synced_at",
  "slc_type",
];

export async function GET() {
  try {
    const result = await db.query(
      `SELECT current_database() AS database_name,
              COALESCE(array_agg(column_name::text), '{}') AS columns
       FROM information_schema.columns
       WHERE table_schema = current_schema() AND table_name = 'requests'`,
    );

    const row = result.rows[0] as { database_name: string; columns: string[] };
    const missing = REQUIRED_REQUEST_COLUMNS.filter((name) => !row.columns.includes(name));
    const schemaOk = row.columns.length > 0 && missing.length === 0;

    return NextResponse.json(
      {
        ok: schemaOk,
        database: "connected",
        databaseName: row.database_name,
        schema: row.columns.length === 0 ? "requests table not found" : schemaOk ? "up to date" : "upgrade required",
        missingColumns: missing,
      },
      { status: schemaOk ? 200 : 503 },
    );
  } catch {
    return NextResponse.json({ ok: false, database: "unavailable" }, { status: 503 });
  }
}
