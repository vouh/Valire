import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { companyLinkLabel, getCompanies, isRemoteImage } from "@/lib/companies";

export const dynamic = "force-dynamic";

const COMING_PLACEHOLDERS = [
  "/images/people/stock-team-workshop.jpg",
  "/images/people/africa-skyline.jpg",
  "/images/people/stock-diverse-team.jpg",
] as const;

export default async function HomePage() {
  const [activeCompanies, pipelineCompanies] = await Promise.all([
    getCompanies({ status: "active" }),
    getCompanies({ status: "coming_soon" }),
  ]);

  const comingTiles =
    pipelineCompanies.length > 0
      ? pipelineCompanies.slice(0, 6).map((company) => ({
          key: company.id,
          src: company.image_url || COMING_PLACEHOLDERS[0],
          label: company.name,
        }))
      : COMING_PLACEHOLDERS.map((src, i) => ({
          key: `placeholder-${i}`,
          src,
          label: "Coming Soon",
        }));

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <Image
            src="/images/people/cta-evening.jpg"
            alt="Valire Group — African excellence"
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: "center 18%" }}
          />
        </div>
        <div className="hero-overlay" />
        <div className="hero-content text-center">
          <p className="hero-kicker section-label mb-5" style={{ color: "#e2b978" }}>
            Valire Group
          </p>
          <h1 className="hero-title font-display mx-auto w-full max-w-4xl text-center text-[2.2rem] leading-[1.08] tracking-[0.06em] sm:text-5xl md:text-6xl lg:text-[4.75rem]">
            Beyond Ordinary
          </h1>
          <p className="hero-copy mx-auto mt-4 max-w-xl text-center text-[0.95rem] leading-relaxed sm:mt-5 sm:text-lg">
            A parent company for fashion, technology, and ventures still on the horizon — by design.
          </p>
          <div className="hero-cta mx-auto mt-7 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:items-center">
            <Link href="/companies" className="btn-solid">
              Our Companies →
            </Link>
            <Link href="/contact" className="btn-ghost on-dark">
              Contact Us →
            </Link>
          </div>
          <Link href="/about" className="glass-play">
            <span className="play-orb" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span>Watch Our Story</span>
          </Link>
        </div>
      </section>

      <div className="wave-wrap" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path fill="var(--bg)" d="M0,64 C240,120 480,0 720,40 C960,80 1200,120 1440,48 L1440,120 L0,120 Z" />
        </svg>
      </div>

      <section className="wave-section px-4 pb-6 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <Reveal>
            <article className="icon-card">
              <div className="icon-bubble">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                </svg>
              </div>
              <h3>Vision</h3>
              <p>We see beyond today to build a better tomorrow across every venture.</p>
              <Link href="/about">Read details →</Link>
            </article>
          </Reveal>
          <Reveal delay={1}>
            <article className="icon-card">
              <div className="icon-bubble">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M3 20l6-10 4 5 4-7 4 12H3z" />
                </svg>
              </div>
              <h3>Ambition</h3>
              <p>We pursue big goals with courage, discipline, and lasting craft.</p>
              <Link href="/about">Read details →</Link>
            </article>
          </Reveal>
          <Reveal delay={2}>
            <article className="icon-card">
              <div className="icon-bubble">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.6 5.7 20.8 8 13.6 2 9.2h7.6L12 2z" />
                </svg>
              </div>
              <h3>Excellence</h3>
              <p>One standard across fashion, technology, and companies still to come.</p>
              <Link href="/companies">Read details →</Link>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-2 md:gap-14">
          <Reveal className="collage">
            <Image
              className="collage-main"
              src="/images/people/team-collab.jpg"
              alt="Valire team collaborating"
              width={900}
              height={1125}
            />
            <Image
              className="collage-float"
              src="/images/people/fashion-lead.jpg"
              alt="African fashion leadership"
              width={700}
              height={933}
            />
            <div className="award-badge">
              <strong>02+</strong>
              <span>Companies under Valire</span>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="section-label">Connecting Vision &amp; Value</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="font-display mt-3 text-[1.85rem] leading-tight sm:text-4xl md:text-5xl">
                Building people, brands &amp; lasting impact
              </h2>
            </Reveal>
            <Reveal delay={2}>
              <p className="mt-5 text-base font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Valire Group creates exceptional companies that outlive us — uniting fashion, technology, and future
                ventures under one standard of excellence.
              </p>
            </Reveal>
            <Reveal delay={2}>
              <ul className="check-list">
                <li>
                  <span className="tick" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  Independent brands with shared excellence
                </li>
                <li>
                  <span className="tick" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  More ventures already on the horizon
                </li>
              </ul>
            </Reveal>
            <Reveal delay={3}>
              <Link href="/about" className="btn-solid mt-8">
                Discover Valire
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-14 md:py-20" style={{ background: "var(--bg-soft)" }}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center md:mb-14">
            <Reveal>
              <p className="section-label">The Group</p>
            </Reveal>
            <Reveal delay={1}>
              <h2 className="font-display mt-3 text-[1.85rem] sm:text-4xl">Our Companies</h2>
            </Reveal>
          </div>
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            {activeCompanies.length === 0 ? (
              <p className="md:col-span-2 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                Companies will appear here once published from admin.
              </p>
            ) : (
              activeCompanies.map((company, i) => {
                const linkLabel = companyLinkLabel(company.website);
                const imageSrc = company.image_url || "/images/products/kelmon-products.jpg";
                return (
                  <Reveal key={company.id} delay={i % 3 === 0 ? undefined : ((i % 3) as 1 | 2)}>
                    <article className="feature-card">
                      <div className="card-media">
                        <Image
                          src={imageSrc}
                          alt={company.name}
                          width={1200}
                          height={800}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: "center" }}
                          unoptimized={isRemoteImage(imageSrc)}
                        />
                      </div>
                      <div className="p-5 sm:p-7">
                        <p className="text-[0.65rem] font-bold tracking-[0.14em]" style={{ color: "var(--gold)" }}>
                          A VALIRE GROUP COMPANY
                        </p>
                        <h3 className="font-display mt-2 text-2xl sm:text-3xl">{company.name}</h3>
                        {company.tagline ? (
                          <p className="mt-3 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                            {company.tagline}
                          </p>
                        ) : null}
                        {company.website && linkLabel ? (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-block text-sm font-bold tracking-wide"
                            style={{ color: "var(--gold)" }}
                          >
                            {linkLabel} →
                          </a>
                        ) : null}
                      </div>
                    </article>
                  </Reveal>
                );
              })
            )}
          </div>
          <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {comingTiles.map((tile, i) => (
              <Reveal key={tile.key} delay={i % 3 === 0 ? undefined : ((i % 3) as 1 | 2)}>
                <div className={`coming-tile min-h-[10.5rem] ${i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
                  <Image
                    src={tile.src}
                    alt=""
                    fill
                    className="object-cover object-top"
                    sizes="(max-width:640px) 100vw, 33vw"
                    unoptimized={isRemoteImage(tile.src)}
                  />
                  <div className="relative z-[1]">
                    <p className="font-display text-xl">{tile.label}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/coming-soon" className="btn-ghost">
              View the Pipeline
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 md:py-16">
        <Reveal>
          <div className="cta-banner mx-auto max-w-7xl">
            <Image
              src="/images/people/team-boardroom.jpg"
              alt="Valire Group leadership team"
              fill
              className="object-cover"
              style={{ objectPosition: "center 20%" }}
              sizes="100vw"
            />
            <div className="cta-veil" />
            <div className="cta-inner mx-auto max-w-2xl">
              <p className="section-label mb-3" style={{ color: "#e2b978" }}>
                Valire Group
              </p>
              <h2 className="font-display text-[1.85rem] leading-tight sm:text-4xl md:text-5xl">
                Beyond Ordinary. Enduring impact.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm text-white/90 sm:text-base">
                One group. Limitless possibilities. Let’s build what comes next.
              </p>
              <div className="mt-7 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mx-auto sm:mt-8 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
                <Link href="/contact" className="btn-solid">
                  Get Started →
                </Link>
                <Link href="/about" className="btn-ghost on-dark">
                  Learn More →
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
