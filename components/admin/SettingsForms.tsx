"use client";

import { useEffect, useState, useTransition } from "react";
import { createAccountAction, sendPasswordResetAction } from "@/app/admin/actions";

type ActionCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  onClose: () => void;
};

function ActionCard({ title, description, children, onClose }: ActionCardProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="settings-modal-title"
        aria-modal="true"
        className="feature-card my-auto w-full max-w-xl space-y-5 p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl" id="settings-modal-title">{title}</h2>
            <p className="admin-soft mt-2 text-sm">{description}</p>
          </div>
          <button
            aria-label="Close dialog"
            className="grid size-10 shrink-0 place-items-center rounded-full border text-xl transition hover:bg-black/5"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function ActionLauncher({
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      className="feature-card group flex min-h-52 w-full flex-col items-start justify-between p-6 text-left transition duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      onClick={onClick}
      type="button"
    >
      <span>
        <span className="block font-display text-2xl">{title}</span>
        <span className="admin-soft mt-3 block max-w-sm text-sm">{description}</span>
      </span>
      <span className="section-label mt-8 inline-flex items-center gap-2">
        Open <span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span>
      </span>
    </button>
  );
}

export function CreateAccountForm({ canCreateAccounts }: { canCreateAccounts: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      {canCreateAccounts ? <ActionLauncher
        title="Add new account"
        description="Create a user or admin account, add a profile photo, and email their temporary sign-in details."
        onClick={() => { setMsg(null); setError(null); setOpen(true); }}
      /> : <div className="feature-card flex min-h-52 flex-col justify-center p-6">
        <span className="font-display text-2xl">Add new account</span>
        <span className="admin-soft mt-3 text-sm">Only a super admin can create accounts.</span>
      </div>}
      {open && canCreateAccounts ? (
        <ActionCard title="Add new account" description="Create an account and set its initial access details." onClose={() => setOpen(false)}>
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              setMsg(null);
              setError(null);
              const form = event.currentTarget;
              const fd = new FormData(form);
              startTransition(async () => {
                const result = await createAccountAction(fd);
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                setMsg("Account created.");
                form.reset();
              });
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="section-label" htmlFor="fullName">Full name</label>
                <input className="form-field mt-2" id="fullName" name="fullName" required />
              </div>
              <div>
                <label className="section-label" htmlFor="newAccountRole">Role</label>
                <select className="form-field mt-2" id="newAccountRole" name="role" defaultValue="user">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div>
              <label className="section-label" htmlFor="email">Email</label>
              <input className="form-field mt-2" id="email" name="email" type="email" required />
            </div>
            <div>
              <label className="section-label" htmlFor="password">Temporary password</label>
                <input className="form-field mt-2" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required />
            </div>
            <div>
              <label className="section-label" htmlFor="accountAvatar">Profile image</label>
              <input className="form-field mt-2" id="accountAvatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" required />
              <p className="admin-soft mt-2 text-xs">JPG, PNG, or WebP. Maximum 5 MB.</p>
            </div>
            {error ? <p className="text-sm" style={{ color: "#b91c1c" }}>{error}</p> : null}
            {msg ? <p className="text-sm" style={{ color: "var(--gold)" }}>{msg}</p> : null}
            <button type="submit" className="btn-solid" disabled={pending}>
              {pending ? "Creating…" : "Create account"}
            </button>
          </form>
        </ActionCard>
      ) : null}
    </>
  );
}

export function ResetPasswordForm() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <ActionLauncher
        title="Reset password"
        description="Send an account holder a secure password reset email through Resend."
        onClick={() => { setMsg(null); setError(null); setOpen(true); }}
      />
      {open ? (
        <ActionCard
          title="Reset password (Resend)"
          description="Generates a Supabase recovery link and sends it with Resend when RESEND_API_KEY is set."
          onClose={() => setOpen(false)}
        >
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              setMsg(null);
              setError(null);
              const fd = new FormData(event.currentTarget);
              startTransition(async () => {
                const result = await sendPasswordResetAction(fd);
                if (!result.ok) {
                  setError(result.error);
                  return;
                }
                setMsg(result.message || "Reset email sent.");
              });
            }}
          >
            <div>
              <label className="section-label" htmlFor="resetEmail">Account email</label>
              <input className="form-field mt-2" id="resetEmail" name="email" type="email" required />
            </div>
            {error ? <p className="text-sm" style={{ color: "#b91c1c" }}>{error}</p> : null}
            {msg ? <p className="text-sm" style={{ color: "var(--gold)" }}>{msg}</p> : null}
            <button type="submit" className="btn-solid" disabled={pending}>
              {pending ? "Sending…" : "Send reset email"}
            </button>
          </form>
        </ActionCard>
      ) : null}
    </>
  );
}
