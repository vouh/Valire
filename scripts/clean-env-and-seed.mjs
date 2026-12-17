import fs from "fs";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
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
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    // Keep first non-empty value; later non-empty overwrites only if previous empty
    if (!env[k] || (v && !env[k])) env[k] = v;
    else if (v) env[k] = v; // prefer later explicit value when cleaning merged file
  }
  return env;
}

function loadMerged() {
  const files = [".env.local", "env.local"].filter((f) => fs.existsSync(f));
  const env = {};
  for (const f of files) {
    const parsed = parseEnv(fs.readFileSync(f, "utf8"));
    for (const [k, v] of Object.entries(parsed)) {
      if (v) env[k] = v;
    }
  }
  return env;
}

const src = loadMerged();

const url = src.NEXT_PUBLIC_SUPABASE_URL || "";
const anon = src.NEXT_PUBLIC_SUPABASE_ANON_KEY || src.ANON_KEY || "";
const service = src.SUPABASE_SERVICE_ROLE_KEY || src.SERVICE_ROLE_KEY || "";
const resendKey = src.RESEND_API_KEY || "";
const fromEmail = src.RESEND_FROM_EMAIL || "Valire Group <onboarding@resend.dev>";
const contactTo = src.RESEND_CONTACT_TO_EMAIL || "peterkelvinkibiru1532@gmail.com";
const testEmail = src.RESEND_TEST_EMAIL || "peterkelvinkibiru1532@gmail.com";
const siteUrl = src.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const dbUrl = src.DATABASE_URL || "";
const dbPassword = src.DATABASE_PASSWORD || "";
const publishable = src.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
const secretKey = src.SECRET_KEY || "";
const directUrl = src.DIRECT_URL || "";

if (!url || !anon || !service) {
  console.error("MISSING_REQUIRED: need URL, anon key, service role key");
  process.exit(1);
}

const initialSuperAdmin =
  src.INITIAL_SUPER_ADMIN_EMAIL || "peterkelvinkibiru1532@gmail.com";

const clean = {
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
  SUPABASE_SERVICE_ROLE_KEY: service,
  NEXT_PUBLIC_SITE_URL: siteUrl,
  INITIAL_SUPER_ADMIN_EMAIL: initialSuperAdmin,
  RESEND_API_KEY: resendKey,
  RESEND_FROM_EMAIL: fromEmail,
  RESEND_CONTACT_TO_EMAIL: contactTo,
  RESEND_TEST_EMAIL: testEmail,
};

if (dbUrl) clean.DATABASE_URL = dbUrl;
if (dbPassword) clean.DATABASE_PASSWORD = dbPassword;
if (publishable) clean.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = publishable;
if (secretKey) clean.SECRET_KEY = secretKey;
if (directUrl) clean.DIRECT_URL = directUrl;

const lines = [
  "# Valire — single source of env (do not commit)",
  "# Supabase",
  `NEXT_PUBLIC_SUPABASE_URL=${clean.NEXT_PUBLIC_SUPABASE_URL}`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY=${clean.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
  `SUPABASE_SERVICE_ROLE_KEY=${clean.SUPABASE_SERVICE_ROLE_KEY}`,
  `NEXT_PUBLIC_SITE_URL=${clean.NEXT_PUBLIC_SITE_URL}`,
  `INITIAL_SUPER_ADMIN_EMAIL=${clean.INITIAL_SUPER_ADMIN_EMAIL}`,
  "",
  "# Resend",
  `RESEND_API_KEY=${clean.RESEND_API_KEY}`,
  `RESEND_FROM_EMAIL=${clean.RESEND_FROM_EMAIL}`,
  `RESEND_CONTACT_TO_EMAIL=${clean.RESEND_CONTACT_TO_EMAIL}`,
  `RESEND_TEST_EMAIL=${clean.RESEND_TEST_EMAIL}`,
  "",
];

if (clean.DATABASE_URL) {
  lines.push("# Database");
  lines.push(`DATABASE_URL=${clean.DATABASE_URL}`);
  if (clean.DATABASE_PASSWORD) lines.push(`DATABASE_PASSWORD=${clean.DATABASE_PASSWORD}`);
  if (clean.DIRECT_URL) lines.push(`DIRECT_URL=${clean.DIRECT_URL}`);
  lines.push("");
}

if (clean.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || clean.SECRET_KEY) {
  lines.push("# Optional Supabase keys");
  if (clean.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    lines.push(`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${clean.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`);
  }
  if (clean.SECRET_KEY) lines.push(`SECRET_KEY=${clean.SECRET_KEY}`);
  lines.push("");
}

fs.writeFileSync(".env.local", lines.join("\n"));
if (fs.existsSync("env.local")) fs.unlinkSync("env.local");

console.log("ENV_CLEAN: OK");
console.log("DELETED_env.local:", !fs.existsSync("env.local"));
console.log("KEYS:", Object.keys(clean).join(", "));
console.log("HAS_RESEND_KEY:", Boolean(resendKey) && resendKey.length > 10);
console.log("RESEND_KEY_PREFIX:", resendKey ? resendKey.slice(0, 3) : "none");

// Seed super admin
const SUPER_EMAIL = "peterkelvinkibiru1532@gmail.com";
const SUPER_NAME = "Peter Kelvin Kibiru";
const TEMP_PASSWORD = `ValireAdmin!${Math.random().toString(36).slice(2, 10)}A1`;

const admin = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const list = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
if (list.error) {
  console.error("LIST_USERS_FAIL:", list.error.message);
  process.exit(1);
}

let user = (list.data.users || []).find(
  (u) => (u.email || "").toLowerCase() === SUPER_EMAIL.toLowerCase(),
);

let created = false;
if (!user) {
  const createdUser = await admin.auth.admin.createUser({
    email: SUPER_EMAIL,
    password: TEMP_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: SUPER_NAME, role: "super_admin" },
    app_metadata: { provisioned_by_super_admin: "true" },
  });
  if (createdUser.error) {
    console.error("CREATE_USER_FAIL:", createdUser.error.message);
    process.exit(1);
  }
  user = createdUser.data.user;
  created = true;
}

const upsert = await admin.from("profiles").upsert({
  id: user.id,
  email: SUPER_EMAIL,
  full_name: SUPER_NAME,
  role: "super_admin",
});

if (upsert.error) {
  // profiles may need direct SQL if RLS blocks service role unexpectedly
  console.log("PROFILE_UPSERT_WARN:", upsert.error.message);
  if (dbUrl) {
    const client = new pg.Client({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false },
    });
    await client.connect();
    await client.query(
      `insert into public.profiles (id, email, full_name, role)
       values ($1, $2, $3, 'admin')
       on conflict (id) do update set email = excluded.email, full_name = excluded.full_name, role = 'super_admin'`,
      [user.id, SUPER_EMAIL, SUPER_NAME],
    );
    await client.end();
    console.log("PROFILE_SQL: OK");
  } else {
    process.exit(1);
  }
} else {
  console.log("PROFILE_UPSERT: OK");
}

console.log("SUPER_ADMIN_EMAIL:", SUPER_EMAIL);
console.log("SUPER_ADMIN_ID:", user.id);
console.log("SUPER_ADMIN_CREATED:", created);
if (created) {
  console.log("TEMP_PASSWORD:", TEMP_PASSWORD);
}

// Test Resend
if (!resendKey) {
  console.log("RESEND_TEST: SKIP (no API key)");
  process.exit(0);
}

const resend = new Resend(resendKey);
const send = await resend.emails.send({
  from: fromEmail,
  to: testEmail,
  subject: "Valire Resend connection test",
  html: `<p>Resend is working for Valire Group.</p><p>Super admin seeded: ${SUPER_EMAIL}</p>`,
});

if (send.error) {
  console.log("RESEND_TEST: FAIL");
  console.log("RESEND_ERROR:", send.error.message);
  process.exitCode = 1;
} else {
  console.log("RESEND_TEST: OK");
  console.log("RESEND_ID:", send.data?.id || "sent");
}
