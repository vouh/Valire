"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<{ text: string; ok?: boolean } | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      setStatus({ text: "Please complete all fields.", ok: false });
      return;
    }

    setStatus({
      text: "Thank you. Your message has been noted — we will respond shortly.",
      ok: true,
    });
    form.reset();
  };

  return (
    <form onSubmit={onSubmit} className="feature-card space-y-7 p-6 sm:p-8" noValidate>
      <div>
        <label className="section-label" htmlFor="name">
          Name
        </label>
        <input className="form-field mt-2" id="name" name="name" type="text" placeholder="Your name" required />
      </div>
      <div>
        <label className="section-label" htmlFor="email">
          Email
        </label>
        <input className="form-field mt-2" id="email" name="email" type="email" placeholder="you@company.com" required />
      </div>
      <div>
        <label className="section-label" htmlFor="subject">
          Subject
        </label>
        <input className="form-field mt-2" id="subject" name="subject" type="text" placeholder="Partnership, press, idea…" />
      </div>
      <div>
        <label className="section-label" htmlFor="message">
          Message
        </label>
        <textarea className="form-field mt-2" id="message" name="message" placeholder="Tell us what you're building." required />
      </div>
      <button type="submit" className="btn-solid w-full sm:w-auto">
        Send Message
      </button>
      {status ? (
        <p className="text-sm" role="status" aria-live="polite" style={{ color: status.ok ? "var(--gold)" : "#b91c1c" }}>
          {status.text}
        </p>
      ) : null}
    </form>
  );
}
