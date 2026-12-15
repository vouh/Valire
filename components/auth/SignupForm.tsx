"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = e.currentTarget;
    const data = new FormData(form);
    const fullName = String(data.get("fullName") || "").trim();
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const confirm = String(data.get("confirm") || "");

    if (password !== confirm) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${origin}/auth/callback?next=/account`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (signUpData.session) {
        router.push("/account");
        router.refresh();
        return;
      }

      router.push("/signup?message=" + encodeURIComponent("Check your email to confirm your account."));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div>
        <label className="section-label" htmlFor="fullName">
          Full name
        </label>
        <input
          className="form-field mt-2"
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          required
        />
      </div>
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
        <label className="section-label" htmlFor="password">
          Password
        </label>
        <input
          className="form-field mt-2"
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          required
          minLength={6}
        />
      </div>
      <div>
        <label className="section-label" htmlFor="confirm">
          Confirm password
        </label>
        <input
          className="form-field mt-2"
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat password"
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
        {loading ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}
