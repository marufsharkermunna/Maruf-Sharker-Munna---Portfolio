"use client";

import { useState, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Languages, Sun, Moon } from "lucide-react";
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
  const { githubUrl, linkedinUrl, resumeUrl } = props;
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [language, setLanguage] = useState(props.language);
  const mounted = useSyncExternalStore(subscribeToMount, getClientMounted, getServerMounted);
  const [observedActiveIds, setObservedActiveIds] = useState<string[]>([]);
  const [headerVisible, setHeaderVisible] = useState(true);
  const sectionNavRef = useRef<HTMLElement>(null);
  const activeIds = useMemo(
    () => (pathname === "/" ? observedActiveIds : []),
    [pathname, observedActiveIds]
  );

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
    let previousY = window.scrollY;
    let visible = previousY < 120;
    const initialVisibilityFrame = requestAnimationFrame(() => {
      visible = window.scrollY < 120;
      setHeaderVisible(visible);
    });

    function onScroll() {
      const currentY = window.scrollY;
      let nextVisible = visible;

      if (currentY < 120) nextVisible = true;
      else if (currentY > previousY + 4) nextVisible = false;
      else if (currentY < previousY - 4) nextVisible = true;

      if (nextVisible !== visible) {
        visible = nextVisible;
        setHeaderVisible(nextVisible);
      }

      previousY = currentY;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(initialVisibilityFrame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const scroll = sectionNavRef.current?.querySelector<HTMLElement>(".section-nav-scroll");
    const active = scroll?.querySelector<HTMLElement>("[aria-current='location']");
    if (!scroll || !active) return;

    const scrollBounds = scroll.getBoundingClientRect();
    const activeBounds = active.getBoundingClientRect();
    const left =
      scroll.scrollLeft +
      activeBounds.left -
      scrollBounds.left -
      (scroll.clientWidth - activeBounds.width) / 2;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    scroll.scrollTo({ left, behavior });
  }, [activeIds]);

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

  return (
    <>
      <header className={`navbar-shell sticky top-0 z-50${headerVisible ? "" : " navbar-hidden"}`}>
        <div className="mx-auto flex max-w-[90rem] flex-nowrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Link href={pathname === "/" ? "#top" : "#main-content"} className="sr-only rounded-md bg-card px-3 py-2 text-sm font-semibold text-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]">
            {t(language, "Skip to content")}
          </Link>
          <Link
            href="/"
            className="flex min-w-0 items-center"
            aria-label="Maruf Sharker Munna home"
          >
            <span className="brand-wordmark" aria-hidden="true">
              <span>Maruf Sharker</span><span className="brand-wordmark-accent">Munna</span>
            </span>
          </Link>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <LanguageSelector language={language} onChange={changeLanguage} />
            {githubUrl && (
              <Link href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={iconClass}>
                <FaGithub className="h-4 w-4" />
              </Link>
            )}
            {linkedinUrl && (
              <Link href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={iconClass}>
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
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
            {resumeUrl && (
              <Link href={resumeUrl} target="_blank" rel="noopener noreferrer" className="px-1 text-sm font-medium text-soft transition hover:text-ink">
                CV
              </Link>
            )}
            <Link href="/#contact" className="rounded-full bg-violet-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-violet-500">
              {t(language, "Let's talk")}
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <LanguageSelector language={language} onChange={changeLanguage} />
            {mounted && (
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label={t(language, "Toggle theme")}
                className={iconClass}
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </header>

      <nav
        ref={sectionNavRef}
        aria-label="Portfolio sections"
        className={`section-nav${headerVisible ? "" : " section-nav-header-hidden"}`}
      >
        <div className="section-nav-scroll mx-auto max-w-[90rem] px-4 lg:px-6">
          <div className="flex w-max min-w-full items-center justify-center gap-0.5 py-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeIds.includes(link.id);
              return (
                <Link
                  key={link.id}
                  href={"/#" + link.id}
                  className={`navbar-link section-nav-link${isActive ? " navbar-link-active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                >
                  {t(language, link.label)}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}