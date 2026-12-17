import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Contact",
  description: "Connect with Valire Group.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        label="Connect"
        title="CONTACT"
        image="/images/people/partners-handshake.jpg"
        alt="Connect with Valire"
      />

      <section className="px-4 py-12 sm:px-6 sm:py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 md:gap-10">
          <div>
            <h2 className="font-display text-[1.65rem] tracking-[0.03em] sm:text-2xl">LET&apos;S BUILD</h2>
            <p className="mt-5 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Partnerships, introductions, and conversations that meet the Valire standard.
            </p>
            <div className="mt-8">
              <p className="section-label">Email</p>
              <a href="mailto:hello@valiregroup.com" className="mt-2 inline-block text-sm" style={{ color: "var(--text)" }}>
                hello@valiregroup.com
              </a>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
