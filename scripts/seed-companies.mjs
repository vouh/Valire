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

const COMPANIES = [
  {
    name: "Kelmon Fashion",
    slug: "kelmon-fashion",
    tagline: "Craft, presence, and modern luxury.",
    website: "https://kelmonfashion.com",
    image_url: "/images/products/kelmon-products.jpg",
    status: "active",
    sort_order: 1,
  },
  {
    name: "Spectre Tech Limited",
    slug: "spectre-tech",
    tagline: "Technology with precision and foresight.",
    website: "https://spectretechltd.com",
    image_url: "/images/products/spectre-products.jpg",
    status: "active",
    sort_order: 2,
  },
  {
    name: "Venture One",
    slug: "venture-one",
    tagline: "A Valire Group company in development.",
    website: null,
    image_url: "/images/people/stock-team-workshop.jpg",
    status: "coming_soon",
    sort_order: 10,
  },
  {
    name: "Venture Two",
    slug: "venture-two",
    tagline: "Building toward the next chapter.",
    website: null,
    image_url: "/images/people/africa-skyline.jpg",
    status: "coming_soon",
    sort_order: 11,
  },
  {
    name: "Venture Three",
    slug: "venture-three",
    tagline: "On the horizon for Valire Group.",
    website: null,
    image_url: "/images/people/stock-diverse-team.jpg",
    status: "coming_soon",
    sort_order: 12,
  },
];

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

// Remove obvious test/demo rows that are not part of the official site seed.
const { error: cleanupError } = await admin
  .from("companies")
  .delete()
  .in("slug", ["hello", "test", "demo"]);

if (cleanupError) {
  console.log("CLEANUP_WARN:", cleanupError.message);
} else {
  console.log("CLEANUP: removed hello/test/demo if present");
}

const { data, error } = await admin.from("companies").upsert(COMPANIES, {
  onConflict: "slug",
  ignoreDuplicates: false,
});

if (error) {
  console.error("SEED_FAIL:", error.message);
  process.exit(1);
}

const { data: rows, error: listError } = await admin
  .from("companies")
  .select("name, slug, website, status, sort_order")
  .order("sort_order", { ascending: true });

if (listError) {
  console.error("LIST_FAIL:", listError.message);
  process.exit(1);
}

console.log("SEED: OK");
console.log("COUNT:", rows?.length || 0);
for (const row of rows || []) {
  console.log(`- ${row.sort_order} ${row.status} ${row.name} ${row.website || "(no site)"}`);
}
void data;
