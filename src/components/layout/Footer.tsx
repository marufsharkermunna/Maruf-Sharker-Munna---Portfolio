"use client";

import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import SocialIcons from "@/components/ui/SocialIcons";
import { t, type SiteLanguage } from "@/lib/i18n";

type FooterProps = {
  fullName: string | null;
  title?: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  googleScholarUrl: string | null;
  researchgateUrl: string | null;
  language: SiteLanguage;
};

export default function Footer(props: FooterProps) {
  const { fullName, title, githubUrl, linkedinUrl, googleScholarUrl, researchgateUrl, language } = props;
  const pathname = usePathname();

  if (pathname && pathname.startsWith("/admin")) return null;

  const year = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <footer className="mt-6 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-full break-words text-xs leading-5 text-soft">
          © {year} {fullName || "Portfolio"}{title ? ` · ${title}` : ""}. {language === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <SocialIcons
            githubUrl={githubUrl}
            linkedinUrl={linkedinUrl}
            googleScholarUrl={googleScholarUrl}
            researchgateUrl={researchgateUrl}
          />
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit items-center gap-2 text-sm text-soft transition hover:text-ink"
          >
            <ArrowUp className="h-4 w-4" />
            {t(language, "Back to top")}
          </button>
        </div>
      </div>
    </footer>
  );
}