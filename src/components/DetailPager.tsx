"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { t, type SiteLanguage } from "@/lib/i18n";

type PagerLink = { href: string; title: string };

export default function DetailPager({
  previous,
  next,
  sectionHref,
  language,
  children,
}: {
  previous?: PagerLink;
  next?: PagerLink;
  sectionHref: string;
  language: SiteLanguage;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true']"))) return;
      if (event.key === "ArrowLeft" && previous) router.push(previous.href);
      if (event.key === "ArrowRight" && next) router.push(next.href);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, previous, router]);

  function onTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const deltaX = start.x - touch.clientX;
    const deltaY = start.y - touch.clientY;
    if (Math.abs(deltaX) < 70 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    const destination = deltaX > 0 ? next : previous;
    if (!destination) return;
    event.preventDefault();
    router.push(destination.href);
  }

  return (
    <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {children}
      <nav aria-label="Detail item navigation" className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-line pt-6">
        {previous ? (
          <Link href={previous.href} aria-label={`${t(language, "Previous")}: ${previous.title}`} className="inline-flex min-w-0 items-center gap-2 rounded-full border border-line bg-card px-4 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-[var(--c1)]">
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="truncate">{t(language, "Previous")}</span>
          </Link>
        ) : <span />}
        <Link href={sectionHref} className="inline-flex items-center gap-2 rounded-full px-3 py-3 text-xs font-bold text-soft transition hover:text-ink">
          <LayoutGrid className="h-4 w-4" />{t(language, "All items")}
        </Link>
        {next ? (
          <Link href={next.href} aria-label={`${t(language, "Next")}: ${next.title}`} className="inline-flex min-w-0 items-center justify-end gap-2 rounded-full border border-line bg-card px-4 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-[var(--c1)]">
            <span className="truncate">{t(language, "Next")}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
