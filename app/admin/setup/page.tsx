import { redirect } from "next/navigation";
import { BootstrapAdminForm } from "@/components/admin/BootstrapAdminForm";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?next=/admin/setup");
  }

  const admin = createAdminClient();
  const { data: ownProfile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (ownProfile?.role === "admin" || ownProfile?.role === "super_admin") {
    redirect("/admin");
  }

  const { count } = await admin
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "super_admin");

  if ((count || 0) > 0) {
    redirect("/admin/login?next=/admin&error=" + encodeURIComponent("Admin access required."));
  }

  const allowedInitialEmail = process.env.INITIAL_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!allowedInitialEmail || user.email?.toLowerCase() !== allowedInitialEmail) {
    return (
      <section className="mx-auto min-h-svh max-w-lg px-4 py-24 sm:px-6">
        <p className="section-label">First-time setup</p>
        <h1 className="font-display mt-3 text-4xl">Super admin setup is restricted</h1>
        <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>
          Set INITIAL_SUPER_ADMIN_EMAIL to the authorized account before completing first-time setup.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-svh max-w-lg px-4 py-24 sm:px-6">
      <p className="section-label">First-time setup</p>
      <h1 className="font-display mt-3 text-4xl">Become the first super admin</h1>
      <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>
        No super admin exists yet. The configured account <strong>{user.email}</strong> can claim super admin access, then open the dashboard.
      </p>
      <div className="mt-8">
        <BootstrapAdminForm />
      </div>
    </section>
  );
}
