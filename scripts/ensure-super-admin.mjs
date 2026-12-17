import fs from "fs";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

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
const email = (env.INITIAL_SUPER_ADMIN_EMAIL || "peterkelvinkibiru1532@gmail.com").trim().toLowerCase();

if (!env.DATABASE_URL) {
  console.error("DATABASE_URL missing");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();

await client.query(`alter table public.profiles drop constraint if exists profiles_role_check`);
await client.query(
  `alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin', 'super_admin'))`,
);

const found = await client.query(
  `select id, email, role from public.profiles where lower(email) = lower($1)`,
  [email],
);

if (!found.rowCount) {
  const authUser = await client.query(
    `select id, email from auth.users where lower(email) = lower($1)`,
    [email],
  );
  if (!authUser.rowCount) {
    console.error("USER_MISSING:", email);
    await client.end();
    process.exit(1);
  }
  await client.query(
    `insert into public.profiles (id, email, full_name, role)
     values ($1, $2, $3, 'super_admin')
     on conflict (id) do update set role = 'super_admin', email = excluded.email`,
    [authUser.rows[0].id, email, "Peter Kelvin Kibiru"],
  );
} else {
  await client.query(`update public.profiles set role = 'super_admin' where lower(email) = lower($1)`, [email]);
}

const after = await client.query(
  `select id, email, role from public.profiles where lower(email) = lower($1)`,
  [email],
);
await client.end();

console.log("SUPER_ADMIN_ENSURED:", after.rows[0]?.email, after.rows[0]?.role);

// Optional login check without changing password
if (env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const login = await supabase.auth.signInWithPassword({ email, password: "12345" });
  if (login.error) {
    console.log("LOGIN_CHECK: FAIL", login.error.message);
  } else {
    console.log("LOGIN_CHECK: OK");
    await supabase.auth.signOut();
  }
}
