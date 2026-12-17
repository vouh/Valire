import fs from "fs";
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
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const email = "peterkelvinkibiru1532@gmail.com";
const password = "12345";

const list = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
if (list.error) {
  console.log("LIST_FAIL", list.error.message);
  process.exit(1);
}

const user = (list.data.users || []).find((u) => (u.email || "").toLowerCase() === email);
if (!user) {
  console.log("USER_MISSING");
  process.exit(1);
}

const updated = await admin.auth.admin.updateUserById(user.id, {
  password,
  email_confirm: true,
  user_metadata: {
    ...(user.user_metadata || {}),
    full_name: "Peter Kelvin Kibiru",
    role: "super_admin",
  },
  app_metadata: { ...(user.app_metadata || {}), provisioned_by_super_admin: "true" },
});

if (updated.error) {
  console.log("UPDATE_FAIL", updated.error.message);
  process.exit(1);
}

await admin.from("profiles").upsert({
  id: user.id,
  email,
  full_name: "Peter Kelvin Kibiru",
  role: "super_admin",
});

console.log("PASSWORD_SET: OK");
console.log("EMAIL:", email);
console.log("USER_ID:", user.id);
