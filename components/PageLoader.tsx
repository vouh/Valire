"use client";

import { useEffect, useState } from "react";

export function PageLoader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDone(true), 220);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className={`page-loader ${done ? "is-done" : ""}`} aria-hidden="true">
      <span className="font-display text-sm tracking-[0.08em]" style={{ color: "var(--gold)" }}>
        VALIRE
      </span>
    </div>
  );
}
