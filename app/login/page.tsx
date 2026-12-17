import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Valire Group account.",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <section className="relative min-h-[100svh] px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <Image
          src="/images/people/partners-handshake.jpg"
          alt=""
          fill
          priority
          className="object-cover opacity-25"
          sizes="100vw"
        />
        <div className="absolute inset-0" style={{ background: "color-mix(in srgb, var(--bg) 82%, transparent)" }} />
      </div>

      <div className="mx-auto w-full max-w-md">
        <p className="section-label text-center">Welcome back</p>
        <h1 className="font-display mt-3 text-center text-4xl tracking-[0.04em] sm:text-5xl">Sign in</h1>
        <p className="mt-4 text-center text-sm font-medium" style={{ color: "var(--text-muted)" }}>
          Access your Valire Group account with Supabase Auth.
        </p>

        {params.error ? (
          <p className="mt-6 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--border)", color: "#b91c1c" }}>
            {params.error}
          </p>
        ) : null}

        <div className="feature-card mt-8 p-6 sm:p-8">
          <LoginForm nextPath={params.next || "/account"} />
        </div>

        <p className="mt-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          New here?{" "}
          <Link href="/signup" className="font-semibold" style={{ color: "var(--gold)" }}>
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
