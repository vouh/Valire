import fs from "fs";
import pg from "pg";

const envFile = fs.existsSync(".env.local") ? ".env.local" : "env.local";
const raw = fs.readFileSync(envFile, "utf8");
const env = {};
for (const line of raw.split(/\r?\n/)) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  let k = t.slice(0, i).trim();
  let v = t.slice(i + 1).trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  env[k] = v;
}

const url = env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}

const sql = fs.readFileSync("supabase/schema.sql", "utf8");
const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

await client.connect();
try {
  await client.query(sql);
  console.log("SCHEMA: OK");
} catch (e) {
  console.error("SCHEMA: FAIL", e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
