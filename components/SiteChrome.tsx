"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InstallPromo } from "@/components/InstallPromo";
import { PageLoader } from "@/components/PageLoader";
import { PwaRegister } from "@/components/PwaRegister";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <>
        <PwaRegister />
        {children}
      </>
    );
  }

  return (
    <>
      <PwaRegister />
      <PageLoader />
      <Header />
      <main>{children}</main>
      <Footer />
      <InstallPromo />
    </>
  );
}
