"use client";

import { FormEvent, useState } from "react";
import { requestPasswordResetAction } from "@/app/auth/password-actions";

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const fd = new FormData(e.currentTarget);
    const result = await requestPasswordResetAction(fd);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label className="section-label" htmlFor="email">
          Email
        </label>
        <input className="form-field mt-2" id="email" name="email" type="email" required placeholder="you@company.com" />
      </div>
      {error ? <p className="text-sm" style={{ color: "#b91c1c" }}>{error}</p> : null}
      {message ? <p className="text-sm" style={{ color: "var(--gold)" }}>{message}</p> : null}
      <button type="submit" className="btn-solid w-full" disabled={loading}>
        {loading ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}
