import Image from "next/image";
import { AdminShell } from "@/components/admin/AdminShell";
import { CreateAccountForm, ResetPasswordForm } from "@/components/admin/SettingsForms";
import { requireAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const profile = await requireAdmin();
  const supabase = await createClient();
  const { data: accounts } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, avatar_url, created_at")
    .order("created_at", { ascending: false });

  return (
    <AdminShell profile={profile} active="settings" title="Settings">
      <p className="admin-soft mb-6 text-sm">
        Create accounts and send password resets through Resend.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <CreateAccountForm canCreateAccounts={profile.role === "super_admin"} />
        <ResetPasswordForm />
      </div>

      <div className="feature-card mt-8 overflow-hidden">
        <div className="border-b px-6 py-4" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-2xl">Existing accounts</h2>
        </div>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {(accounts || []).map((account) => (
            <div key={account.id} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  {account.avatar_url ? <Image src={account.avatar_url} alt="" width={40} height={40} unoptimized className="size-10 rounded-full object-cover" /> : null}
                  <div>
                    <p className="font-medium">{account.full_name || "—"}</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {account.email}
                </p>
                  </div>
                </div>
              </div>
              <p className="section-label">{account.role}</p>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
