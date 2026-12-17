import type { Metadata } from "next";
import Image from "next/image";
import { AdminForgotPasswordForm } from "@/components/admin/AdminForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function AdminForgotPasswordPage() {
  return (
    <div className="staff-login-page" data-theme="light">
      <div className="staff-login-card">
        <aside className="staff-login-brand">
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
          <h1 className="staff-login-title">Reset password</h1>
          <p className="staff-login-copy">
            Enter your staff email. You&apos;ll receive an email with a reset link.
          </p>
          <AdminForgotPasswordForm />
        </section>
      </div>
    </div>
  );
}
