import { AdminShell } from "@/components/admin/AdminShell";
import { CompaniesManager, type AdminCompany } from "@/components/admin/CompaniesManager";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const { data: companies } = await supabase
    .from("companies")
    .select("id, name, slug, tagline, website, image_url, status")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <AdminShell profile={profile} active="companies" title="Companies">
      <CompaniesManager companies={(companies || []) as AdminCompany[]} />
    </AdminShell>
  );
}
