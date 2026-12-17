"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { promoteSelfToAdminAction } from "@/app/admin/actions";

export function BootstrapAdminForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <button
      type="button"
      className="btn-solid w-full"
      disabled={pending}
      onClick={() => {
        setError(null);
        startTransition(async () => {
          const result = await promoteSelfToAdminAction();
          if (!result.ok) {
            setError(result.error);
            return;
          }
          router.push("/admin");
          router.refresh();
        });
      }}
    >
      {pending ? "Promoting…" : "Become super admin"}
      {error ? (
        <span className="mt-3 block text-xs normal-case tracking-normal" style={{ color: "#fecaca" }}>
          {error}
        </span>
      ) : null}
    </button>
  );
}
