import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account",
  description: "Your Valire Group account.",
};

export default async function AccountPage() {
  let user = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    redirect("/login?next=/account&error=" + encodeURIComponent("Configure Supabase env vars first."));
  }

  if (!user) {
    redirect("/login?next=/account");
  }

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles")
    .select("avatar_url, role")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    user.email?.split("@")[0] ||
    "Member";

  return (
    <section className="min-h-[70svh] px-4 pb-20 pt-28 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="section-label">Account · {profile?.role || "user"}</p>
        {profile?.avatar_url ? (
          <Image src={profile.avatar_url} alt={`${fullName} profile`} width={96} height={96} unoptimized className="mt-4 size-24 rounded-full object-cover" />
        ) : null}
        <h1 className="font-display mt-3 text-4xl tracking-[0.04em] sm:text-5xl">Welcome, {fullName}</h1>
        <p className="mt-4 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
          You are signed in with Supabase Auth.
        </p>

        <div className="feature-card mt-10 space-y-5 p-6 sm:p-8">
          <div>
            <p className="section-label">Email</p>
            <p className="mt-2 text-sm font-medium">{user.email}</p>
          </div>
          <div>
            <p className="section-label">User ID</p>
            <p className="mt-2 break-all text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              {user.id}
            </p>
          </div>
          <div>
            <p className="section-label">Last sign-in</p>
            <p className="mt-2 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              {user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : "—"}
            </p>
          </div>
          <SignOutButton />
        </div>
      </div>
    </section>
  );
}
