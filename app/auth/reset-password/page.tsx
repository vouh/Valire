import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set new password",
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ firstLogin?: string }> }) {
  const { firstLogin } = await searchParams;
  return (
    <section className="mx-auto min-h-[80svh] max-w-md px-4 pb-16 pt-28 sm:px-6">
      <p className="section-label text-center">Security</p>
      <h1 className="font-display mt-3 text-center text-4xl">{firstLogin ? "Change your temporary password" : "Set new password"}</h1>
      {firstLogin ? <p className="mt-4 text-center text-sm" style={{ color: "var(--text-muted)" }}>Choose a new password to activate your account.</p> : null}
      <div className="feature-card mt-8 p-6 sm:p-8">
        <ResetPasswordForm />
      </div>
    </section>
  );
}
