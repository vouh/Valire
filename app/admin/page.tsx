import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const profile = await requireAdmin();
  const supabase = await createClient();

  const [{ count: companies }, { count: accounts }] = await Promise.all([
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  return (
    <AdminShell profile={profile} active="overview" title="Dashboard">
      <div className="admin-stat-grid">
        <div className="admin-stat-card" style={{ ["--accent" as string]: "#c9a46a" }}>
          <div>
            <p className="admin-stat-label">Companies</p>
            <Link href="/admin/companies" className="admin-stat-link">
              Manage →
            </Link>
          </div>
          <p className="admin-stat-value">{companies ?? 0}</p>
        </div>
        <div className="admin-stat-card" style={{ ["--accent" as string]: "#b86b45" }}>
          <div>
            <p className="admin-stat-label">Accounts</p>
            <Link href="/admin/settings" className="admin-stat-link">
              Settings →
            </Link>
          </div>
          <p className="admin-stat-value">{accounts ?? 0}</p>
        </div>
        <div className="admin-stat-card" style={{ ["--accent" as string]: "#e8d5d0" }}>
          <div>
            <p className="admin-stat-label">Active role</p>
            <p className="admin-stat-link" style={{ pointerEvents: "none" }}>
              Admin
            </p>
          </div>
          <p className="admin-stat-value" style={{ fontSize: "1.85rem" }}>
            OK
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
