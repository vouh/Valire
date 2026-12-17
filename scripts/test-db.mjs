import fs from "fs";
import pg from "pg";

const raw = fs.readFileSync("env.local", "utf8");
const env = {};
for (const line of raw.split(/\r?\n/)) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  let k = t.slice(0, i).trim();
  let v = t.slice(i + 1).trim();
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1);
  }
  env[k] = v;
}

const url = env.DATABASE_URL;
if (!url) {
  console.log("STATUS: FAIL");
  console.log("ERROR: DATABASE_URL missing in env.local");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
});

try {
  const t0 = Date.now();
  await client.connect();
  const r = await client.query(
    "select current_database() as db, current_user as usr, version() as version, now() as now",
  );
  const ms = Date.now() - t0;
  console.log("STATUS: OK");
  console.log("LATENCY_MS:", ms);
  console.log("DATABASE:", r.rows[0].db);
  console.log("USER:", r.rows[0].usr);
  console.log("NOW:", r.rows[0].now.toISOString());
  console.log("VERSION:", String(r.rows[0].version).split(",")[0]);
  await client.end();
} catch (e) {
  console.log("STATUS: FAIL");
  console.log("ERROR_CODE:", e.code || "n/a");
  console.log("ERROR:", e.message);
  process.exitCode = 1;
  try {
    await client.end();
  } catch {
    /* ignore */
  }
}
