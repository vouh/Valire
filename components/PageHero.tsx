import Image from "next/image";
import { Reveal } from "./Reveal";

type PageHeroProps = {
  label: string;
  title: string;
  image: string;
  alt: string;
};

export function PageHero({ label, title, image, alt }: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-hero-bg">
        <Image src={image} alt={alt} fill priority sizes="100vw" className="object-cover object-top" />
      </div>
      <div className="page-hero-overlay" />
      <Reveal>
        <p className="section-label">{label}</p>
      </Reveal>
      <Reveal delay={1}>
        <h1 className="font-display mt-3 text-[1.85rem] leading-tight tracking-[0.08em] sm:text-4xl md:text-5xl">
          {title}
        </h1>
      </Reveal>
    </section>
  );
}
