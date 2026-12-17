import fs from "fs";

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

const src = parseEnv(fs.readFileSync("env.local", "utf8"));
const destPath = ".env.local";
const dest = fs.existsSync(destPath) ? parseEnv(fs.readFileSync(destPath, "utf8")) : {};

dest.NEXT_PUBLIC_SUPABASE_URL =
  src.NEXT_PUBLIC_SUPABASE_URL || dest.NEXT_PUBLIC_SUPABASE_URL || "";
dest.NEXT_PUBLIC_SUPABASE_ANON_KEY =
  src.ANON_KEY || src.NEXT_PUBLIC_SUPABASE_ANON_KEY || dest.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
dest.SUPABASE_SERVICE_ROLE_KEY =
  src.SERVICE_ROLE_KEY || src.SUPABASE_SERVICE_ROLE_KEY || dest.SUPABASE_SERVICE_ROLE_KEY || "";
if (!dest.RESEND_API_KEY) dest.RESEND_API_KEY = src.RESEND_API_KEY || "";
if (!dest.RESEND_FROM_EMAIL) {
  dest.RESEND_FROM_EMAIL = src.RESEND_FROM_EMAIL || "Valire Group <onboarding@resend.dev>";
}

fs.writeFileSync(
  destPath,
  Object.entries(dest)
    .map(([k, v]) => `${k}=${v}`)
    .join("\n") + "\n",
);

console.log("merged keys:", Object.keys(dest).join(", "));
console.log("has_service_role:", Boolean(dest.SUPABASE_SERVICE_ROLE_KEY));
console.log("has_resend:", Boolean(dest.RESEND_API_KEY));
