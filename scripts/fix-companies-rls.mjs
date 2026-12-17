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

await client.query(`
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'super_admin')
  );
$$;
`);

await client.query(`alter table public.companies enable row level security`);
await client.query(`drop policy if exists "companies_public_read" on public.companies`);
await client.query(`
create policy "companies_public_read"
  on public.companies for select
  using (true)
`);
await client.query(`drop policy if exists "companies_admin_write" on public.companies`);
await client.query(`drop policy if exists "companies_admin_insert" on public.companies`);
await client.query(`
create policy "companies_admin_insert"
  on public.companies for insert
  with check (public.is_admin())
`);
await client.query(`drop policy if exists "companies_admin_update" on public.companies`);
await client.query(`
create policy "companies_admin_update"
  on public.companies for update
  using (public.is_admin())
`);
await client.query(`drop policy if exists "companies_admin_delete" on public.companies`);
await client.query(`
create policy "companies_admin_delete"
  on public.companies for delete
  using (public.is_admin())
`);

const policies = await client.query(`
  select policyname, cmd
  from pg_policies
  where schemaname = 'public' and tablename = 'companies'
  order by policyname
`);
console.log("COMPANIES_POLICIES=" + JSON.stringify(policies.rows));
await client.end();
