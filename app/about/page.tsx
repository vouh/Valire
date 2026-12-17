import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About",
  description: "Purpose, vision, mission, and pillars of Valire Group.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="Who We Are"
        title="ABOUT"
        image="/images/people/team-boardroom.jpg"
        alt="Valire Group leadership"
      />

      <section className="px-4 py-12 sm:px-6 sm:py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 md:items-center">
          <div>
            <Reveal>
              <p className="section-label">Our Name</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="font-display mt-3 text-[1.85rem] tracking-[0.05em] sm:text-3xl">VALIRE</h2>
            </Reveal>
            <Reveal delay={2}>
              <p className="mt-5 text-sm font-medium leading-relaxed sm:text-base" style={{ color: "var(--text-muted)" }}>
                A name born from purpose. Valire represents the principles that guide every company we build and every
                impact we create.
              </p>
            </Reveal>
          </div>
          <Reveal>
            <div className="img-frame split-media overflow-hidden rounded-2xl">
              <Image src="/images/people/team-collab.jpg" alt="Valire team at work" fill className="object-cover object-top" sizes="(max-width:768px) 100vw, 50vw" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-14" style={{ background: "var(--bg-soft)" }}>
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <Reveal>
            <div className="feature-card p-6">
              <p className="section-label">Purpose</p>
              <p className="mt-4 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                To create exceptional value that outlives us and improves the lives we touch.
              </p>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <div className="feature-card p-6">
              <p className="section-label">Vision</p>
              <p className="mt-4 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                To be a globally respected group that builds, connects and elevates industries for generations.
              </p>
            </div>
          </Reveal>
          <Reveal delay={2}>
            <div className="feature-card p-6">
              <p className="section-label">Mission</p>
              <p className="mt-4 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                To build beyond ordinary businesses through innovation, integrity and excellence.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-14 text-center sm:px-6 md:py-20">
        <Reveal>
          <p className="section-label">Brand Promise</p>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="font-display mt-3 text-2xl tracking-[0.06em] gold-text sm:text-3xl">BEYOND ORDINARY</h2>
        </Reveal>
        <Reveal delay={2}>
          <p className="mx-auto mt-5 max-w-xl text-sm font-medium" style={{ color: "var(--text-muted)" }}>
            We do not follow trends. We set standards.
          </p>
        </Reveal>
      </section>

      <section className="px-4 pb-14 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <Reveal>
              <p className="section-label">An African Group</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="font-display mt-3 text-2xl sm:text-3xl">Built for people, brands &amp; continents</h2>
            </Reveal>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {(
              [
                ["/images/people/stock-african-woman-portrait.jpg", "African leadership"],
                ["/images/people/stock-african-man-portrait.jpg", "African leadership"],
                ["/images/people/fashion-lead.jpg", "Fashion leadership"],
                ["/images/people/tech-lead.jpg", "Technology leadership"],
              ] as const
            ).map(([src, alt], i) => (
              <Reveal key={src} delay={i === 1 || i === 2 ? (i as 1 | 2) : undefined}>
                <div className="img-frame overflow-hidden rounded-2xl" style={{ aspectRatio: "3/4" }}>
                  <Image src={src} alt={alt} fill className="object-cover object-top" sizes="(max-width:1024px) 50vw, 25vw" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <Reveal>
              <p className="section-label">Our Pillars</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="font-display mt-3 text-2xl tracking-[0.03em]">THE VALUES WE LIVE</h2>
            </Reveal>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["VISION", "We see beyond today to build a better tomorrow."],
              ["AMBITION", "We pursue big goals with courage and discipline."],
              ["LEGACY", "We build with purpose for impact that lasts."],
              ["INNOVATION", "We challenge limits and create smarter solutions."],
              ["RESILIENCE", "We adapt, overcome and keep moving forward."],
              ["EXCELLENCE", "We are committed to the highest standards."],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={(i % 3 === 0 ? undefined : ((i % 3) as 1 | 2))}>
                <div className="feature-card p-6">
                  <h3 className="font-display tracking-[0.05em]">{title}</h3>
                  <p className="mt-3 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                    {body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/companies" className="btn-solid">
              Meet Our Companies
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
