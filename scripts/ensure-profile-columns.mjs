import fs from "fs";
import pg from "pg";

function parseEnv(raw) {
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
  return env;
}

const env = parseEnv(fs.readFileSync(".env.local", "utf8"));
const client = new pg.Client({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
await client.query(`alter table public.profiles add column if not exists avatar_url text`);
await client.query(
  `alter table public.profiles add column if not exists must_change_password boolean not null default false`,
);
await client.query(`alter table public.profiles drop constraint if exists profiles_role_check`);
await client.query(
  `alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin', 'super_admin'))`,
);
await client.query(
  `update public.profiles set role = 'super_admin' where lower(email) = lower($1)`,
  ["peterkelvinkibiru1532@gmail.com"],
);
const cols = await client.query(
  `select column_name from information_schema.columns
   where table_schema='public' and table_name='profiles'
   order by ordinal_position`,
);
console.log("COLS=" + cols.rows.map((r) => r.column_name).join(","));
const role = await client.query(
  `select email, role from public.profiles where lower(email)=lower($1)`,
  ["peterkelvinkibiru1532@gmail.com"],
);
console.log("PROFILE=" + JSON.stringify(role.rows));
await client.end();
