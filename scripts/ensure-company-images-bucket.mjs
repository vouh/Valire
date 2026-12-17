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
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const service = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !service) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const admin = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: buckets, error: listError } = await admin.storage.listBuckets();
if (listError) {
  console.error("LIST_BUCKETS_FAIL:", listError.message);
  process.exit(1);
}

const exists = buckets?.some((b) => b.id === "company-images" || b.name === "company-images");
if (exists) {
  console.log("BUCKET: company-images already exists");
} else {
  const { error } = await admin.storage.createBucket("company-images", {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });
  if (error) {
    console.error("CREATE_BUCKET_FAIL:", error.message);
    process.exit(1);
  }
  console.log("BUCKET: company-images created");
}

const { data: publicUrl } = admin.storage.from("company-images").getPublicUrl("example.jpg");
console.log("PUBLIC_BASE:", publicUrl.publicUrl.replace(/example\.jpg$/, ""));
console.log("PATH_PATTERN: company-images/{slug}/{uuid}.jpg|png|webp");
console.log("DB_FIELD: companies.image_url stores the public URL");
