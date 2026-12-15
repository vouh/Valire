import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  withMark?: boolean;
  className?: string;
};

export function BrandLogo({ withMark = true, className = "" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`${withMark ? "brand-lockup" : "logo-wrap"} shrink-0 ${className}`.trim()}
      aria-label="Valire Group home"
    >
      {withMark ? (
        <Image src="/assets/logo-mark.png" alt="" width={40} height={40} className="v-mark" unoptimized />
      ) : null}
      <span className="logo-wrap">
        <Image
          src="/assets/logo-wordmark-dark.svg"
          alt="Valire Group"
          width={160}
          height={36}
          className="logo-on-light h-8 w-auto md:h-[2.35rem]"
          unoptimized
        />
        <Image
          src="/assets/logo-wordmark-light.svg"
          alt=""
          width={160}
          height={36}
          className="logo-on-dark h-8 w-auto md:h-[2.35rem]"
          aria-hidden
          unoptimized
        />
      </span>
    </Link>
  );
}
