import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { companyLinkLabel, getCompanies, isRemoteImage } from "@/lib/companies";

export const metadata: Metadata = {
  title: "Companies",
  description: "Kelmon Fashion, Spectre Tech Limited, and more Valire Group ventures.",
};

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const companies = await getCompanies({ status: "active" });

  return (
    <>
      <PageHero
        label="The Portfolio"
        title="COMPANIES"
        image="/images/people/africa-skyline.jpg"
        alt="African enterprise horizon"
      />

      {companies.length === 0 ? (
        <section className="px-4 py-16 text-center sm:px-6">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No active companies yet.
          </p>
        </section>
      ) : (
        companies.map((company, index) => {
          const imageSrc = company.image_url || "/images/products/kelmon-products.jpg";
          const linkLabel = companyLinkLabel(company.website);
          const reverse = index % 2 === 1;

          return (
            <section
              key={company.id}
              className={`px-4 sm:px-6 ${index === 0 ? "py-12 sm:py-14 md:py-20" : "pb-12 md:pb-20"}`}
              style={reverse ? { background: "var(--bg-soft)" } : undefined}
            >
              <div
                className={`mx-auto grid max-w-7xl gap-8 md:grid-cols-2 md:items-center md:gap-10 ${
                  reverse ? "py-12 md:py-20" : ""
                }`}
              >
                <Reveal className={reverse ? "order-2 md:order-2" : "order-2 md:order-1"}>
                  <div className="img-frame split-media overflow-hidden rounded-2xl">
                    <Image
                      src={imageSrc}
                      alt={company.name}
                      fill
                      className="object-cover"
                      style={{ objectPosition: "center" }}
                      sizes="(max-width:768px) 100vw, 50vw"
                      unoptimized={isRemoteImage(imageSrc)}
                    />
                  </div>
                </Reveal>
                <div className={reverse ? "order-1 md:order-1" : "order-1 md:order-2"}>
                  <p className="text-[0.6rem] tracking-[0.04em]" style={{ color: "var(--gold)" }}>
                    A VALIRE GROUP COMPANY
                  </p>
                  <h2 className="font-display mt-3 text-[1.65rem] tracking-[0.04em] sm:text-3xl">
                    {company.name.toUpperCase()}
                  </h2>
                  {company.tagline ? (
                    <p className="mt-5 text-sm font-medium leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {company.tagline}
                    </p>
                  ) : null}
                  {company.website && linkLabel ? (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-solid mt-8"
                    >
                      Visit {linkLabel}
                    </a>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })
      )}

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
