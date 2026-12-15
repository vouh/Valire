"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export function AuthNav({ compact = false }: { compact?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const supabase = createClient();

      supabase.auth.getUser().then(({ data }) => {
        setUser(data.user);
        setReady(true);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        setReady(true);
      });

      return () => subscription.unsubscribe();
    } catch {
      setReady(true);
      return;
    }
  }, []);

  if (!ready) {
    return (
      <span className={compact ? "text-sm" : "btn-ghost !min-h-10 !px-4 !text-[0.62rem] opacity-40"} aria-hidden>
        …
      </span>
    );
  }

  if (user) {
    return (
      <div className={compact ? "flex flex-col gap-4" : "flex items-center gap-2"}>
        <Link
          href="/account"
          className={compact ? "nav-link text-base" : "btn-ghost !min-h-10 !px-4 !text-[0.62rem]"}
        >
          Account
        </Link>
        {!compact ? (
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn-solid !min-h-10 !px-4 !text-[0.62rem]">
              Sign out
            </button>
          </form>
        ) : (
          <form action="/auth/signout" method="post">
            <button type="submit" className="nav-link text-base text-left">
              Sign out
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className={compact ? "flex flex-col gap-4" : "flex items-center gap-2"}>
      <Link href="/login" className={compact ? "nav-link text-base" : "btn-ghost !min-h-10 !px-4 !text-[0.62rem]"}>
        Sign in
      </Link>
      <Link href="/signup" className={compact ? "btn-solid mt-2 w-full" : "btn-solid !min-h-10 !px-4 !text-[0.62rem]"}>
        Join
      </Link>
    </div>
  );
}
