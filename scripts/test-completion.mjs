/**
 * Regression tests for CDD completion saves.
 * Run after npm install: npm run test:completion
 * Uses an in-memory DB stub; does not touch Railway or invoke real webhooks.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const actionsSource = readFileSync(resolve(root, "src/actions/request-actions.ts"), "utf8");
const schema = readFileSync(resolve(root, "database/schema.sql"), "utf8");
const pageSource = readFileSync(resolve(root, "src/app/requests/[id]/page.tsx"), "utf8");
const submitPageSource = readFileSync(resolve(root, "src/app/submit/page.tsx"), "utf8");
const slcSource = readFileSync(resolve(root, "src/lib/slc.ts"), "utf8");

for (const name of ["course_link", "unit_number", "special_notes", "tracker_synced_at", "slc_type"]) {
  assert.match(schema, new RegExp(`ALTER TABLE requests ADD COLUMN IF NOT EXISTS ${name}\\b`));
}
assert.doesNotMatch(pageSource, /course-link-required|Add the course page link before marking/);
assert.match(pageSource, /Course Link\{?" "\}?/);
// SLC dropdown is mandatory on the PMD form and shown on the request page.
assert.match(submitPageSource, /<select name="slc_type" defaultValue="" required>/);
assert.match(pageSource, /slcLabel\(request\.slc_type\)/);

const slcModule = {};
vm.runInNewContext(
  ts.transpileModule(slcSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText,
  { exports: slcModule },
);
assert.equal(slcModule.SLC_OPTIONS.map((o) => o.label).join("|"), "New SLC Portal|Old SLC Portal|Both");

const compiled = ts.transpileModule(actionsSource, {
  fileName: "request-actions.ts",
  reportDiagnostics: true,
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
assert.equal((compiled.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error).length, 0, "TypeScript syntax errors");

class Redirect extends Error {
  constructor(url) { super(`Redirect: ${url}`); this.url = url; }
}

function setup({ originalStatus = "QA_REVIEW", originalTrackerSyncedAt = null, unitNumber = "5", hasWebhook = true, webhookSuccess = true, failSelect = false, failUpdate = false, failSchedule = false, failInsert = false } = {}) {
  const current = {
    qualification: "Level 5 Safeguarding",
    course_link: null,
    unit_number: unitNumber,
    unit_title: "Safeguarding Policies",
    assigned_to: null,
    status: originalStatus,
    issue_flag: "NONE",
    formatted_link: null,
    internal_notes: null,
    tracker_synced_at: originalTrackerSyncedAt,
  };
  const scheduled = [];
  const networkCalls = [];
  const statements = [];

  async function query(sql, params = []) {
    statements.push({ sql, params });
    const normalized = sql.trim().replace(/\s+/g, " ").toUpperCase();
    if (normalized.startsWith("SELECT") && normalized.includes("FROM REQUESTS")) {
      if (failSelect) throw new Error("Missing database column");
      return { rowCount: 1, rows: [{ ...current }] };
    }
    if (normalized.startsWith("UPDATE REQUESTS") && normalized.includes("SET ASSIGNED_TO")) {
      if (failUpdate) throw new Error("Database update failed");
      current.assigned_to = params[1];
      current.status = params[2];
      current.issue_flag = params[3];
      current.formatted_link = params[4];
      current.internal_notes = params[5];
      current.course_link = params[6];
      return { rowCount: 1 };
    }
    if (normalized.startsWith("INSERT INTO REQUESTS") && failInsert) {
      throw new Error('column "slc_type" of relation "requests" does not exist');
    }
    if (normalized.startsWith("UPDATE REQUESTS") && normalized.includes("SET TRACKER_SYNCED_AT")) {
      current.tracker_synced_at = "synced";
      return { rowCount: 1 };
    }
    return { rowCount: 1, rows: [] };
  }

  const modules = {
    "node:crypto": require("node:crypto"),
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect(url) { throw new Redirect(url); } },
    "next/server": { after(fn) { if (failSchedule) throw new Error("Scheduler unavailable"); scheduled.push(fn); } },
    "@/lib/auth": { requireSession: async (roles) => (roles && roles.includes("PMD") ? { name: "PMD Tester", role: "PMD" } : { name: "CDD Tester", role: "CDD" }) },
    "@/lib/db": { db: { query, connect: async () => ({ query, release() {} }) } },
    "@/lib/format": { normaliseUrl(value) { if (!value) return null; try { const u = new URL(String(value)); return u.protocol === "https:" ? u.toString() : null; } catch { return null; } } },
    "@/lib/team": { isAllowedTeamMember: () => true },
    "@/lib/slc": slcModule,
  };
  const exports = {};
  const context = {
    exports,
    require(specifier) {
      assert.ok(Object.hasOwn(modules, specifier), `Unexpected dependency: ${specifier}`);
      return modules[specifier];
    },
    process: { env: { ...(hasWebhook ? { COMPLETED_TRACKER_WEBHOOK_URL: "https://example.org/flow" } : {}) } },
    fetch: async (...args) => {
      networkCalls.push(args);
      return webhookSuccess ? { ok: true } : { ok: false, status: 400, text: async () => "Flow rejected data" };
    },
    setTimeout() { return 1; },
    clearTimeout() {},
    AbortController,
    FormData,
    URL,
    console,
  };
  vm.runInNewContext(compiled.outputText, context, { filename: "request-actions.js" });

  async function save(fields = {}) {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      assigned_to: "CDD Tester",
      course_link: "",
      status: "COMPLETED",
      issue_flag: "NONE",
      formatted_link: "",
      internal_notes: "",
      ...fields,
    })) form.set(key, value);
    try {
      await exports.updateRequestAction("123e4567-e89b-12d3-a456-426614174000", form);
      assert.fail("Expected the save action to redirect");
    } catch (error) {
      if (!(error instanceof Redirect)) throw error;
      return error.url;
    }
  }
  async function create(fields = {}) {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      qualification: "Level 5 Safeguarding",
      unit_number: "5",
      unit_title: "Safeguarding Policies",
      source_link: "https://example.org/doc",
      expected_date: "2026-12-01",
      priority: "NORMAL",
      special_notes: "",
      slc_type: "NEW_SLC",
      ...fields,
    })) if (value !== undefined) form.set(key, value);
    try {
      await exports.createRequestAction(form);
      assert.fail("Expected the create action to redirect");
    } catch (error) {
      if (!(error instanceof Redirect)) throw error;
      return error.url;
    }
  }
  return { save, create, current, scheduled, statements, networkCalls };
}

// 1. Blank Course Link must not block completion, and tracker receives a blank string.
{
  const t = setup();
  assert.equal(await t.save(), "/requests/123e4567-e89b-12d3-a456-426614174000?saved=1");
  assert.equal(t.current.status, "COMPLETED");
  assert.equal(t.current.course_link, null);
  assert.equal(t.networkCalls.length, 0, "Webhook must not delay the save");
  assert.equal(t.scheduled.length, 1);
  await t.scheduled[0]();
  assert.equal(JSON.parse(t.networkCalls[0][1].body).courseLink, "");
  assert.equal(t.current.tracker_synced_at, "synced");
}

// 2. Webhook failure must not undo a completed request.
{
  const t = setup({ webhookSuccess: false });
  assert.match(await t.save(), /saved=1$/);
  assert.equal(t.current.status, "COMPLETED");
  await t.scheduled[0]();
  assert.equal(t.current.status, "COMPLETED");
  assert.equal(t.current.tracker_synced_at, null);
}

// 3. Missing tracker configuration must not undo a completed request.
{
  const t = setup({ hasWebhook: false });
  assert.match(await t.save(), /saved=1$/);
  await t.scheduled[0]();
  assert.equal(t.current.status, "COMPLETED");
}

// 4. Invalid non-empty link is rejected, valid links still work.
{
  const invalid = setup();
  assert.match(await invalid.save({ course_link: "http://example.org" }), /error=course-link$/);
  assert.equal(invalid.current.status, "QA_REVIEW");
  const valid = setup();
  assert.match(await valid.save({ course_link: "https://example.org/course" }), /saved=1$/);
  assert.equal(valid.current.course_link, "https://example.org/course");
}

// 5. A previously completed, unsynced record can be saved again to retry syncing.
{
  const t = setup({ originalStatus: "COMPLETED" });
  assert.match(await t.save(), /saved=1$/);
  assert.equal(t.scheduled.length, 1);
}

// 6. Legacy request without unit number must still complete normally.
{
  const t = setup({ unitNumber: null });
  assert.match(await t.save(), /saved=1$/);
  assert.equal(t.current.status, "COMPLETED");
  assert.equal(t.scheduled.length, 0);
}

// 7. Saving a non-completed status with an empty Course Link still works.
{
  const t = setup();
  assert.match(await t.save({ status: "FORMATTING" }), /saved=1$/);
  assert.equal(t.current.status, "FORMATTING");
  assert.equal(t.scheduled.length, 0);
}

// 8. A failed database query returns an actionable error instead of pretending to save.
{
  const t = setup({ failSelect: true });
  assert.match(await t.save(), /error=save-failed$/);
  assert.equal(t.current.status, "QA_REVIEW");
}

// 9. If post-response work cannot be scheduled, the completed record is still saved.
{
  const t = setup({ failSchedule: true });
  assert.match(await t.save(), /saved=1$/);
  assert.equal(t.current.status, "COMPLETED");
}

// 10. PMD must choose an SLC option; missing or unknown values are rejected before any insert.
{
  for (const slc of [undefined, "", "SOMETHING_ELSE"]) {
    const t = setup();
    assert.equal(await t.create({ slc_type: slc }), "/submit?error=slc");
    assert.ok(!t.statements.some((s) => /INSERT INTO requests/i.test(s.sql)), "No request may be saved without an SLC option");
  }
}

// 11. Each valid SLC option is stored with the request and recorded in the activity log.
{
  for (const [value, label] of [["NEW_SLC", "New SLC Portal"], ["OLD_SLC", "Old SLC Portal"], ["BOTH", "Both"]]) {
    const t = setup();
    assert.match(await t.create({ slc_type: value }), /^\/requests\/[0-9a-f-]+\?created=1$/);
    const insert = t.statements.find((s) => /INSERT INTO requests/i.test(s.sql));
    assert.match(insert.sql, /slc_type/);
    assert.equal(insert.params.at(-1), value);
    const log = t.statements.find((s) => /INSERT INTO activity_log/i.test(s.sql));
    assert.match(log.params.at(-1), new RegExp(`\\(${label}\\)`));
  }
}

// 12. If the database is not upgraded, PMD gets a clear error instead of a server crash.
{
  const t = setup({ failInsert: true });
  assert.equal(await t.create(), "/submit?error=save-failed");
  assert.ok(t.statements.some((s) => /ROLLBACK/i.test(s.sql)));
}

console.log("PASS: 12 regression scenarios (completion saves + mandatory SLC + create save errors) plus schema/UI checks");
