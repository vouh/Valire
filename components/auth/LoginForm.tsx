"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  nextPath?: string;
};

export function LoginForm({ nextPath = "/account" }: LoginFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div>
        <label className="section-label" htmlFor="email">
          Email
        </label>
        <input
          className="form-field mt-2"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
        />
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <label className="section-label" htmlFor="password">
            Password
          </label>
          <Link href="/forgot-password" className="text-[0.65rem] tracking-[0.08em] uppercase" style={{ color: "var(--text-muted)" }}>
            Forgot?
          </Link>
        </div>
        <input
          className="form-field mt-2"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          required
          minLength={6}
        />
      </div>

      {error ? (
        <p className="text-sm" style={{ color: "#b91c1c" }} role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn-solid w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
