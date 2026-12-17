"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { requestPasswordResetAction } from "@/app/auth/password-actions";

export function AdminForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const result = await requestPasswordResetAction(new FormData(e.currentTarget));
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message);
  };

  return (
    <form onSubmit={onSubmit} className="staff-login-form" noValidate>
      <div className="staff-field">
        <label htmlFor="admin-reset-email">Email</label>
        <input
          id="admin-reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
        />
      </div>

      {error ? <p className="staff-error">{error}</p> : null}
      {message ? <p className="staff-success">{message}</p> : null}

      <button type="submit" className="staff-submit" disabled={loading}>
        {loading ? "Sending…" : "Send reset link"}
      </button>

      <Link href="/admin/login" className="staff-forgot">
        Back to sign in
      </Link>
    </form>
  );
}
