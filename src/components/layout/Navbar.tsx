"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Languages, Menu, X, Sun, Moon } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { t, type SiteLanguage } from "@/lib/i18n";

const NAV_LINKS = [
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Education", id: "education" },
  { label: "Research", id: "research" },
  { label: "Certifications", id: "certifications" },
  { label: "Film", id: "films" },
  { label: "Writing & Books", id: "writing" },
  { label: "Awards", id: "awards" },
  { label: "News", id: "news" },
  { label: "Connect", id: "connect" },
];

type NavbarProps = {
  fullName?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  resumeUrl?: string | null;
  language: SiteLanguage;
};

const iconClass =
  "flex h-9 w-9 items-center justify-center rounded-full border border-line text-soft transition hover:border-sec-skills hover:text-ink";
const subscribeToMount = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

function LanguageSelector({
  language,
  onChange,
  className = "",
}: {
  language: SiteLanguage;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-xs font-medium text-soft ${className}`}>
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{t(language, "Toggle language")}</span>
      <select
        aria-label={t(language, "Toggle language")}
        value={language}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer bg-transparent text-ink outline-none"
      >
        <option value="en">English</option>
        <option value="bn">বাংলা</option>
      </select>
    </label>
  );
}

export default function Navbar(props: NavbarProps) {
  const { fullName, githubUrl, linkedinUrl, resumeUrl } = props;
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [language, setLanguage] = useState(props.language);
  const mounted = useSyncExternalStore(subscribeToMount, getClientMounted, getServerMounted);
  const [observedActiveIds, setObservedActiveIds] = useState<string[]>([]);
  const [nameVisible, setNameVisible] = useState(false);
  const activeIds = pathname === "/" ? observedActiveIds : [];
  const showName = pathname !== "/" || nameVisible;

  function changeLanguage(value: string) {
    const nextLanguage: SiteLanguage = value === "bn" ? "bn" : "en";
    document.cookie = `site-language=${nextLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLanguage;
    setLanguage(nextLanguage);
    window.dispatchEvent(new CustomEvent("portfolio-language-change", {
      detail: { code: nextLanguage === "bn" ? "bn-BD" : "en-US" },
    }));
    router.refresh();
  }

  useEffect(() => {
    if (pathname !== "/") return;

    const target = document.getElementById("hero-name");

    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setNameVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        });
      },
      { threshold: 0 }
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    const visible = new Set<string>();

    const elements = NAV_LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        });

        const group = new Set(visible);

        if (group.has("experience") || group.has("education")) {
          group.add("experience");
          group.add("education");
        }

        setObservedActiveIds(Array.from(group));
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    function onScroll() {
      if (window.scrollY < 200) {
        visible.clear();
        setObservedActiveIds([]);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  if (pathname && pathname.startsWith("/admin")) return null;

  const nameClass = showName
    ? "block max-w-[220px] overflow-hidden whitespace-nowrap font-heading text-sm font-bold text-ink opacity-100 transition-all duration-300"
    : "block max-w-0 overflow-hidden whitespace-nowrap font-heading text-sm font-bold text-ink opacity-0 transition-all duration-300";

  return (
    <header className="navbar-shell sticky top-0 z-50 border-b border-line">
      <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3"
          aria-label={t(language, "Home")}
        >
          <Image src="/logo.svg" alt="Maruf Sharker Munna" width={40} height={40} priority className="h-10 w-10 shrink-0 rounded-[13px] object-cover shadow-sm" />
          <span className={nameClass}>{fullName}</span>
        </Link>

        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-line pt-2 lg:order-none lg:w-auto lg:border-t-0 lg:pt-0">
          {NAV_LINKS.map((link) => {
            const isActive = activeIds.includes(link.id);
            const linkClass = isActive
              ? "navbar-link navbar-link-active"
              : "navbar-link";

            return (
              <Link key={link.id} href={"/#" + link.id} className={linkClass}>
                {t(language, link.label)}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-sec-skills" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <LanguageSelector language={language} onChange={changeLanguage} />
          {githubUrl && (
            <Link
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className={iconClass}
            >
              <FaGithub className="h-4 w-4" />
            </Link>
          )}
          {linkedinUrl && (
            <Link
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className={iconClass}
            >
              <FaLinkedinIn className="h-4 w-4" />
            </Link>
          )}

          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={t(language, "Toggle theme")}
              className={iconClass}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}

          {resumeUrl && (
            <Link
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-1 text-sm font-medium text-soft transition hover:text-ink"
            >
              CV
            </Link>
          )}

          <Link
            href="/#contact"
            className="rounded-full bg-violet-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
          >
            {t(language, "Let's talk")}
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-3 xl:hidden">
          <LanguageSelector language={language} onChange={changeLanguage} />
          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={t(language, "Toggle theme")}
              className={iconClass}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t(language, "Toggle menu")}
            className={iconClass}
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-page px-6 py-5 xl:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              const isActive = activeIds.includes(link.id);
              const linkClass = isActive
                ? "text-sm font-medium text-sec-skills"
                : "text-sm text-soft";

              return (
                <Link
                  key={link.id}
                  href={"/#" + link.id}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  {t(language, link.label)}
                </Link>
              );
            })}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <LanguageSelector language={language} onChange={changeLanguage} />
              {githubUrl && (
                <Link
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className={iconClass}
                >
                  <FaGithub className="h-4 w-4" />
                </Link>
              )}
              {linkedinUrl && (
                <Link
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className={iconClass}
                >
                  <FaLinkedinIn className="h-4 w-4" />
                </Link>
              )}
              {resumeUrl && (
                <Link
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-1 text-sm font-medium text-soft"
                >
                  {t(language, "CV")}
                </Link>
              )}
              <Link
                href="/#contact"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-violet-600 px-5 py-2 text-sm font-medium text-white"
              >
                {t(language, "Let's talk")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}