import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AdminProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  avatar_url?: string | null;
};

export async function requireAdmin(): Promise<AdminProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?next=/admin");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    redirect("/admin/login?next=/admin&error=" + encodeURIComponent(profileError.message));
  }

  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    // If nobody is a super admin yet, send them to bootstrap setup.
    try {
      const admin = createAdminClient();
      const { count } = await admin
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "super_admin");
      if ((count || 0) === 0) {
        redirect("/admin/setup");
      }
    } catch {
      // Missing service role / DB issues should not hang the route.
    }
    redirect("/admin/login?next=/admin&error=" + encodeURIComponent("Admin access required."));
  }

  return profile as AdminProfile;
}

export async function requireSuperAdmin(): Promise<AdminProfile> {
  const profile = await requireAdmin();
  if (profile.role !== "super_admin") {
    redirect("/admin?error=" + encodeURIComponent("Super admin access required."));
  }
  return profile;
}
