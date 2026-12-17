import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Staff Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If a staff session exists, send them to the dashboard.
  // Non-staff sessions stay here so they can switch accounts without a redirect loop.
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profile?.role === "admin" || profile?.role === "super_admin") {
      redirect("/admin");
    }
  }

  return (
    <div className="staff-login-page" data-theme="light">
      <div className="staff-login-card">
        <aside className="staff-login-brand" aria-hidden="false">
          <div className="staff-login-brand-inner">
            <Image
              src="/assets/logo-mark.png"
              alt="Valire"
              width={160}
              height={160}
              className="staff-login-logo"
              priority
              unoptimized
            />
            <p className="staff-login-wordmark">VALIRE</p>
            <p className="staff-login-staff">Staff login</p>
          </div>
        </aside>

        <section className="staff-login-panel">
          <h1 className="staff-login-title">Sign in</h1>
          <AdminLoginForm />
        </section>
      </div>
    </div>
  );
}
