import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { CopyrightYear } from "./CopyrightYear";

export function Footer() {
  return (
    <footer className="site-footer px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <BrandLogo withMark />
          <p className="mt-4 max-w-xs text-sm font-medium" style={{ color: "var(--text-muted)" }}>
            Beyond Ordinary. One group. Limitless possibilities.
          </p>
        </div>
        <div>
          <p className="section-label mb-4">Explore</p>
          <div className="flex flex-col gap-2">
            <Link href="/about" className="footer-link">
              About
            </Link>
            <Link href="/companies" className="footer-link">
              Companies
            </Link>
            <Link href="/coming-soon" className="footer-link">
              Coming Soon
            </Link>
            <Link href="/contact" className="footer-link">
              Contact
            </Link>
          </div>
        </div>
        <div>
          <p className="section-label mb-4">Companies</p>
          <div className="flex flex-col gap-2">
            <a href="https://kelmonfashion.com" className="footer-link" target="_blank" rel="noopener noreferrer">
              Kelmon Fashion
            </a>
            <a href="https://spectretechltd.com" className="footer-link" target="_blank" rel="noopener noreferrer">
              Spectre Tech Limited
            </a>
          </div>
        </div>
      </div>
      <div className="gold-line mx-auto mt-10 max-w-7xl" />
      <p className="mt-6 text-center text-[0.62rem] tracking-[0.06em]" style={{ color: "var(--text-muted)" }}>
        © <CopyrightYear /> VALIRE GROUP. ALL RIGHTS RESERVED.
      </p>
    </footer>
  );
}

