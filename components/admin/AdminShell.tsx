"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminProfile } from "@/lib/auth/admin";

const LINKS = [
  {
    href: "/admin",
    label: "Dashboard",
    key: "overview",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/admin/companies",
    label: "Companies",
    key: "companies",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-6h6v6" />
      </svg>
    ),
  },
  {
    href: "/admin/settings",
    label: "Settings",
    key: "settings",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </svg>
    ),
  },
] as const;

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatTopDate(date: Date) {
  return date
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .toUpperCase()
    .replace(/,/g, "");
}

export function AdminShell({
  profile,
  children,
  active,
  title = "Dashboard",
}: {
  profile: AdminProfile;
  children: React.ReactNode;
  active: "overview" | "companies" | "settings";
  title?: string;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const firstName = (profile.full_name || profile.email || "Admin").split(" ")[0];
  const displayName = profile.full_name?.trim() || firstName;

  const { greeting, dateLabel } = useMemo(() => {
    const now = new Date();
    return {
      greeting: `${greetingForHour(now.getHours())} ${firstName}`,
      dateLabel: formatTopDate(now),
    };
  }, [firstName]);

  function toggleMenu() {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 980.98px)").matches) {
      setNavOpen((v) => !v);
      return;
    }
    setSidebarCollapsed((v) => !v);
  }

  function toggleTheme() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("valire-theme", next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#1a0f0a" : "#f7f4ef");
  }

  return (
    <div
      className={`admin-app ${navOpen ? "is-nav-open" : ""} ${sidebarCollapsed ? "is-sidebar-collapsed" : ""}`}
    >
      <div className="admin-sidebar-backdrop" onClick={() => setNavOpen(false)} aria-hidden />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <Image
            src="/assets/logo-wordmark-light.svg"
            alt="Valire"
            width={140}
            height={36}
            className="admin-brand-logo"
            unoptimized
          />
        </div>

        <nav className="admin-nav" aria-label="Admin">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-nav-link ${active === link.key ? "is-active" : ""}`}
              onClick={() => setNavOpen(false)}
            >
              <span className="admin-nav-icon">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <Link href="/account" className="admin-nav-link" onClick={() => setNavOpen(false)}>
            <span className="admin-nav-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
            </span>
            <span>My profile</span>
          </Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className="admin-nav-link admin-signout">
              <span className="admin-nav-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M10 17l-5-5 5-5" />
                  <path d="M5 12h11" />
                  <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
                </svg>
              </span>
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-btn"
              aria-label="Toggle menu"
              onClick={toggleMenu}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div>
              <h1 className="admin-page-title">{title}</h1>
              <p className="admin-greeting">{greeting}</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <p className="admin-date">{dateLabel}</p>

            <button
              type="button"
              className="admin-icon-btn admin-theme-btn"
              aria-label="Switch theme"
              title="Switch theme"
              onClick={toggleTheme}
            >
              <svg className="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z" />
              </svg>
              <svg className="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            </button>

            <button type="button" className="admin-icon-btn admin-bell" aria-label="Notifications">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M6 9a6 6 0 1 1 12 0c0 3.2 1.2 4.6 2 5.5H4c.8-.9 2-2.3 2-5.5z" />
                <path d="M10 19a2 2 0 0 0 4 0" />
              </svg>
              <span className="admin-bell-badge">3</span>
            </button>

            <div className="admin-user-chip">
              <span className="admin-user-name">{displayName}</span>
              <div className="admin-avatar" aria-hidden>
                {(firstName[0] || "A").toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
