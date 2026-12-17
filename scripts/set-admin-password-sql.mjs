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
const email = "peterkelvinkibiru1532@gmail.com";
const password = "12345";

const client = new pg.Client({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
await client.query(`create extension if not exists pgcrypto`);

const result = await client.query(
  `update auth.users
   set
     encrypted_password = crypt($1, gen_salt('bf')),
     email_confirmed_at = coalesce(email_confirmed_at, now()),
     updated_at = now()
   where lower(email) = lower($2)
   returning id, email`,
  [password, email],
);

if (!result.rowCount) {
  console.log("USER_MISSING");
  await client.end();
  process.exit(1);
}

const userId = result.rows[0].id;
await client.query(
  `insert into public.profiles (id, email, full_name, role)
   values ($1, $2, $3, 'super_admin')
   on conflict (id) do update
     set email = excluded.email,
         full_name = excluded.full_name,
         role = 'super_admin'`,
  [userId, email, "Peter Kelvin Kibiru"],
);

await client.end();

// Verify sign-in works with anon client
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const login = await supabase.auth.signInWithPassword({ email, password });
if (login.error) {
  console.log("LOGIN_VERIFY_FAIL", login.error.message);
  process.exit(1);
}

console.log("PASSWORD_SET: OK");
console.log("LOGIN_VERIFY: OK");
console.log("EMAIL:", email);
console.log("USER_ID:", userId);

await supabase.auth.signOut();
