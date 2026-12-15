import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Coming Soon",
  description: "New Valire Group companies are on the horizon.",
};

const tiles = [
  { src: "/images/people/team-collab.jpg", n: "01", status: "IN DEVELOPMENT" },
  { src: "/images/products/kelmon-products.jpg", n: "02", status: "IN DEVELOPMENT" },
  { src: "/images/people/stock-african-woman-portrait.jpg", n: "03", status: "IN DEVELOPMENT" },
  { src: "/images/people/stock-african-man-portrait.jpg", n: "04", status: "ON THE HORIZON" },
  { src: "/images/people/partners-handshake.jpg", n: "05", status: "ON THE HORIZON" },
  { src: "/images/people/stock-city-towers.jpg", n: "+", status: "LIMITLESS", label: "AND MORE" },
] as const;

export default function ComingSoonPage() {
  return (
    <>
      <PageHero label="The Pipeline" title="COMING SOON" image="/images/people/africa-skyline.jpg" alt="Horizon" />

      <section className="px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile, i) => (
            <Reveal key={tile.n + tile.src} delay={i % 3 === 0 ? undefined : ((i % 3) as 1 | 2)}>
              <article className="coming-tile min-h-[14rem]">
                <Image src={tile.src} alt="" fill className="object-cover object-top" sizes="33vw" />
                <div className="relative z-[1]">
                  <p className="font-display text-3xl" style={{ color: "color-mix(in srgb, var(--gold) 50%, transparent)" }}>
                    {tile.n}
                  </p>
                  <p className="mt-3 tracking-[0.08em]">{"label" in tile ? tile.label : "VENTURE"}</p>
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
