import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getCompanies, isRemoteImage } from "@/lib/companies";

export const metadata: Metadata = {
  title: "Coming Soon",
  description: "New Valire Group companies are on the horizon.",
};

export const dynamic = "force-dynamic";

const FALLBACK = [
  { src: "/images/people/team-collab.jpg", n: "01", status: "IN DEVELOPMENT", label: "VENTURE" },
  { src: "/images/products/kelmon-products.jpg", n: "02", status: "IN DEVELOPMENT", label: "VENTURE" },
  { src: "/images/people/stock-african-woman-portrait.jpg", n: "03", status: "IN DEVELOPMENT", label: "VENTURE" },
  { src: "/images/people/stock-african-man-portrait.jpg", n: "04", status: "ON THE HORIZON", label: "VENTURE" },
  { src: "/images/people/partners-handshake.jpg", n: "05", status: "ON THE HORIZON", label: "VENTURE" },
  { src: "/images/people/stock-city-towers.jpg", n: "+", status: "LIMITLESS", label: "AND MORE" },
] as const;

export default async function ComingSoonPage() {
  const pipeline = await getCompanies({ status: "coming_soon" });
  const tiles =
    pipeline.length > 0
      ? [
          ...pipeline.map((company, i) => ({
            key: company.id,
            src: company.image_url || FALLBACK[i % FALLBACK.length].src,
            n: String(i + 1).padStart(2, "0"),
            status: "IN DEVELOPMENT",
            label: company.name.toUpperCase(),
          })),
          {
            key: "more",
            src: "/images/people/stock-city-towers.jpg",
            n: "+",
            status: "LIMITLESS",
            label: "AND MORE",
          },
        ]
      : FALLBACK.map((tile, i) => ({ ...tile, key: `fallback-${i}` }));

  return (
    <>
      <PageHero label="The Pipeline" title="COMING SOON" image="/images/people/africa-skyline.jpg" alt="Horizon" />

      <section className="px-4 py-12 sm:px-6 sm:py-14 md:py-16">
        <div className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {tiles.map((tile, i) => (
            <Reveal key={tile.key} delay={i % 3 === 0 ? undefined : ((i % 3) as 1 | 2)}>
              <article className="coming-tile min-h-[12rem] sm:min-h-[14rem]">
                <Image
                  src={tile.src}
                  alt=""
                  fill
                  className="object-cover object-top"
                  sizes="(max-width:640px) 100vw, 33vw"
                  unoptimized={isRemoteImage(tile.src)}
                />
                <div className="relative z-[1]">
                  <p className="font-display text-3xl" style={{ color: "color-mix(in srgb, var(--gold) 50%, transparent)" }}>
                    {tile.n}
                  </p>
                  <p className="mt-3 tracking-[0.08em]">{tile.label}</p>
                  <p className="mt-2 text-[0.62rem] tracking-[0.04em]" style={{ color: "var(--gold)" }}>
                    {tile.status}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-16 text-center sm:px-6" style={{ background: "var(--bg-soft)" }}>
        <Reveal>
          <h2 className="font-display text-2xl tracking-[0.03em] sm:text-3xl">WANT TO BUILD WITH US?</h2>
        </Reveal>
        <Reveal delay={1}>
          <Link href="/contact" className="btn-solid mt-8">
            Get in Touch
          </Link>
        </Reveal>
      </section>
    </>
  );
}
