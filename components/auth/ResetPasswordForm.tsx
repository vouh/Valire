"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { updatePasswordAction } from "@/app/auth/password-actions";

export function ResetPasswordForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const result = await updatePasswordAction(new FormData(e.currentTarget));
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message);
    router.push(result.redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label className="section-label" htmlFor="password">
          New password
        </label>
        <input className="form-field mt-2" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div>
        <label className="section-label" htmlFor="confirm">
          Confirm password
        </label>
        <input className="form-field mt-2" id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      {error ? <p className="text-sm" style={{ color: "#b91c1c" }}>{error}</p> : null}
      {message ? (
        <p className="text-sm" style={{ color: "var(--gold)" }}>
          {message}{" "}
          <Link href="/account" className="underline">Continue</Link>
        </p>
      ) : null}
      <button type="submit" className="btn-solid w-full" disabled={loading}>
        {loading ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}
