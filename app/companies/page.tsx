import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Companies",
  description: "Kelmon Fashion, Spectre Tech Limited, and more Valire Group ventures.",
};

export default function CompaniesPage() {
  return (
    <>
      <PageHero
        label="The Portfolio"
        title="COMPANIES"
        image="/images/people/africa-skyline.jpg"
        alt="African enterprise horizon"
      />

      <section className="px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <Reveal className="order-2 md:order-1">
            <div className="img-frame split-media overflow-hidden rounded-2xl">
              <Image
                src="/images/products/kelmon-boutique.jpg"
                alt="Kelmon Fashion products"
                fill
                className="object-cover"
                style={{ objectPosition: "center" }}
                sizes="(max-width:768px) 100vw, 50vw"
              />
            </div>
          </Reveal>
          <div className="order-1 md:order-2">
            <p className="text-[0.6rem] tracking-[0.04em]" style={{ color: "var(--gold)" }}>
              A VALIRE GROUP COMPANY
            </p>
            <h2 className="font-display mt-3 text-2xl tracking-[0.04em] sm:text-3xl">KELMON FASHION</h2>
            <p className="mt-5 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Modern luxury fashion with intentional craft — designed to elevate presence.
            </p>
            <a href="https://kelmonfashion.com" target="_blank" rel="noopener noreferrer" className="btn-solid mt-8">
              Visit kelmonfashion.com
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 pb-14 sm:px-6 md:pb-20" style={{ background: "var(--bg-soft)" }}>
        <div className="mx-auto grid max-w-7xl gap-10 py-14 md:grid-cols-2 md:items-center md:py-20">
          <div>
            <p className="text-[0.6rem] tracking-[0.04em]" style={{ color: "var(--gold)" }}>
              A VALIRE GROUP COMPANY
            </p>
            <h2 className="font-display mt-3 text-2xl tracking-[0.08em] sm:text-3xl">SPECTRE TECH LIMITED</h2>
            <p className="mt-5 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Technology products and platforms engineered to scale with purpose.
            </p>
            <a href="https://spectretechltd.com" target="_blank" rel="noopener noreferrer" className="btn-solid mt-8">
              Visit spectretechltd.com
            </a>
          </div>
          <Reveal>
            <div className="img-frame split-media overflow-hidden rounded-2xl">
              <Image
                src="/images/products/spectre-hardware.jpg"
                alt="Spectre Tech products"
                fill
                className="object-cover"
                style={{ objectPosition: "center" }}
                sizes="(max-width:768px) 100vw, 50vw"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16 text-center sm:px-6">
        <Reveal>
          <p className="section-label">The Horizon</p>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="font-display mt-3 text-2xl tracking-[0.03em] sm:text-3xl">MORE COMPANIES ARE COMING</h2>
        </Reveal>
        <Reveal delay={2}>
          <Link href="/coming-soon" className="btn-ghost mt-8">
            See What&apos;s Coming
          </Link>
        </Reveal>
      </section>
    </>
  );
}
