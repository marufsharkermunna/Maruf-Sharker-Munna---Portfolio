"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { createClient } from "@/lib/supabase-browser";
import { motion, useInView, useReducedMotion } from "framer-motion";
import SkillLogo from "@/components/ui/SkillLogo";
import { t, type SiteLanguage } from "@/lib/i18n";

export function Clock() {
  const [now, setNow] = useState("");
  const [visits, setVisits] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "medium", hour12: true }));
    tick();
    const id = setInterval(tick, 1000);
    createClient().rpc("add_visit").then(({ data }) => setVisits(data));
    return () => clearInterval(id);
  }, []);
  return <p className="text-xs text-soft">{now}{visits !== null && <><br />Visits: {visits}</>}</p>;
}

export function Mode() {
  const { resolvedTheme, setTheme } = useTheme();
  return <button className="text-xs underline text-soft" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>Light / Dark</button>;
}

export function SkillChip({ name, icon }: { name: string; icon?: string | null }) {
  return (
    <li className="group flex items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4 text-sm text-ink transition duration-300 hover:-translate-y-1 hover:border-[var(--c1)] hover:shadow-md">
      <SkillLogo name={name} icon={icon ?? null} size="sm" />
      {name}
    </li>
  );
}

export function ContactForm({ language }: { language: SiteLanguage }) {
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    try {
      const { error } = await createClient().from("messages").insert(Object.fromEntries(new FormData(form)));
      if (error) {
        console.error("[contact form]", error.message);
        setMsg("Could not send.");
        return;
      }
      setMsg("Message sent.");
      form.reset();
    } catch (error) {
      console.error("[contact form]", error);
      setMsg("Could not send.");
    } finally {
      setSending(false);
    }
  }
  const box = "w-full rounded-xl border border-line bg-transparent px-4 py-3 text-ink";
  return (
    <form onSubmit={send} className="space-y-3">
      <input name="name" required maxLength={100} placeholder={t(language, "Your name")} className={box} />
      <input name="email" type="email" required maxLength={200} placeholder={t(language, "Your email")} className={box} />
      <textarea name="body" required maxLength={3000} rows={4} placeholder={t(language, "Message")} className={box} />
      <button disabled={sending} className="min-h-11 rounded-full bg-[var(--c1)] px-6 py-3 text-white disabled:cursor-wait disabled:opacity-60">
        {sending ? (language === "bn" ? "পাঠানো হচ্ছে..." : "Sending...") : t(language, "Send")}
      </button>
      <p role="status" className="text-sm text-soft">{msg ? t(language, msg) : ""}</p>
    </form>
  );
}

const ROLES = ["Software Engineer", "Writer", "Filmmaker"];
const BENGALI_ROLES = ["সফটওয়্যার প্রকৌশলী", "লেখক", "চলচ্চিত্র নির্মাতা"];

export function Typing({ language }: { language: SiteLanguage }) {
  const roles = language === "bn" ? BENGALI_ROLES : ROLES;
  const [step, setStep] = useState({ word: 0, len: roles[0].length, back: false });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { word, len, back } = step;
    const full = !back && len === roles[word].length;
    const id = setTimeout(() => {
      if (full) setStep({ word, len, back: true });
      else if (back && len === 0) setStep({ word: (word + 1) % roles.length, len: 0, back: false });
      else setStep({ word, len: len + (back ? -1 : 1), back });
    }, full ? 1500 : back ? 45 : 90);
    return () => clearTimeout(id);
  }, [step, roles]);
  return (
    <p className="mt-2 min-h-8 font-heading text-xl font-semibold">
      {roles[step.word].slice(0, step.len)}<span className="caret">|</span>
    </p>
  );
}

// Sections and cards rise into view while scrolling.
export function Reveal() {
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("shown"); seen.unobserve(e.target); }
      });
    });
    document.querySelectorAll("main section, main article").forEach((el) => {
      el.classList.add("reveal");
      seen.observe(el);
    });
    return () => seen.disconnect();
  }, []);
  return null;
}

type PortraitFrameProps = {
  src: string;
  alt: string;
  label: string;
  aspect: string;
  radius: string;
  position: string;
  cardSize: "compact" | "standard" | "large";
  frameBorderEnabled: boolean;
  lightStyle: "single" | "double" | "dashed" | "pulse" | "sweep" | "none";
  frameStyle: "depth" | "minimal" | "glow" | "outline" | "neon" | "glass" | "classic" | "polaroid" | "circle";
  frameColor: string;
  accentColor: string;
  showLabel: boolean;
  motionEnabled: boolean;
};

type PortraitFrameStyle = React.CSSProperties & {
  "--photo-aspect": string;
  "--photo-radius": string;
  "--photo-position": string;
  "--photo-card-width": string;
  "--photo-light-aspect": string;
  "--photo-frame-color": string;
  "--photo-accent-color": string;
};

export function PortraitFrame({ src, alt, label, aspect, radius, position, cardSize, frameBorderEnabled, lightStyle, frameStyle, frameColor, accentColor, showLabel, motionEnabled }: PortraitFrameProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);

  function tilt(event: React.PointerEvent<HTMLDivElement>) {
    if (!motionEnabled || !frame || window.matchMedia("(pointer: coarse)").matches) return;
    const bounds = frame.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    frame.style.setProperty("--tilt-x", `${y * -7}deg`);
    frame.style.setProperty("--tilt-y", `${x * 9}deg`);
    frame.style.setProperty("--light-x", `${(x + 0.5) * 100}%`);
    frame.style.setProperty("--light-y", `${(y + 0.5) * 100}%`);
  }

  function reset() {
    if (!frame) return;
    frame.style.setProperty("--tilt-x", "0deg");
    frame.style.setProperty("--tilt-y", "0deg");
    frame.style.setProperty("--light-x", "32%");
    frame.style.setProperty("--light-y", "24%");
  }

  return (
    <div
      ref={setFrame}
      onPointerMove={motionEnabled ? tilt : undefined}
      onPointerLeave={motionEnabled ? reset : undefined}
      style={{
        "--photo-aspect": aspect,
        "--photo-radius": radius,
        "--photo-position": position,
        "--photo-card-width": cardSize === "compact" ? "19rem" : cardSize === "large" ? "27rem" : "23rem",
        "--photo-light-aspect": frameStyle === "circle" ? "1 / 1" : aspect,
        "--photo-frame-color": frameColor,
        "--photo-accent-color": accentColor,
      } as PortraitFrameStyle}
      className={`portrait-frame portrait-frame-style-${frameStyle} ${frameBorderEnabled ? "" : "portrait-frame-borderless"} relative mx-auto w-full max-w-[23rem] ${motionEnabled ? "" : "portrait-frame-static"}`}
    >
      {motionEnabled && lightStyle !== "none" && (
        <>
          <span className={`portrait-orbit-light portrait-orbit-light-${lightStyle}`} aria-hidden="true" />
          {lightStyle === "double" && <span className="portrait-orbit-light portrait-orbit-light-secondary" aria-hidden="true" />}
        </>
      )}
      <div className="portrait-photo">
        <img src={src} alt={alt} className="portrait-image" />
        {motionEnabled && <span className="portrait-lighting" aria-hidden="true" />}
      </div>
      {showLabel && (
        <div className="portrait-caption">
          <span className="portrait-caption-mark" />
          <div>
            <p className="portrait-caption-name">{alt}</p>
            <p className="portrait-caption-label">{label}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function MotionInterface() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionEnabled = !document.body.classList.contains("site-motion-off") && !reducedMotion;
    const threeDimensionalEnabled = !document.body.classList.contains("site-3d-off") && motionEnabled &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cardSelector = "main a[aria-label^='View details for'], main a[aria-label^='Read '], .film-card, .writing-card, .award-card, .news-lead, .news-row, .free-book-card";
    const cardCleanups = new Map<HTMLElement, () => void>();
    const enhanceCard = (card: HTMLElement) => {
      if (!motionEnabled || cardCleanups.has(card)) return;
      card.classList.add("site-motion-card");
      if (!threeDimensionalEnabled || !card.matches(".certificate-card-with-image, .project-card")) {
        cardCleanups.set(card, () => card.classList.remove("site-motion-card"));
        return;
      }

      card.classList.add("site-3d-card");
      const onMove = (event: PointerEvent) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty("--card-tilt-x", `${y * -5}deg`);
        card.style.setProperty("--card-tilt-y", `${x * 6}deg`);
        card.style.setProperty("--card-media-x", `${x * -12}px`);
        card.style.setProperty("--card-media-y", `${y * -12}px`);
        card.style.setProperty("--card-model-x", `${x * 16}deg`);
        card.style.setProperty("--card-model-y", `${y * -12}deg`);
      };
      const onLeave = () => {
        card.style.setProperty("--card-tilt-x", "0deg");
        card.style.setProperty("--card-tilt-y", "0deg");
        card.style.setProperty("--card-media-x", "0px");
        card.style.setProperty("--card-media-y", "0px");
        card.style.setProperty("--card-model-x", "0deg");
        card.style.setProperty("--card-model-y", "0deg");
      };
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      cardCleanups.set(card, () => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
        card.classList.remove("site-3d-card", "site-motion-card");
      });
    };
    const discoverCards = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches(cardSelector)) enhanceCard(node);
      node.querySelectorAll<HTMLElement>(cardSelector).forEach(enhanceCard);
    };
    const forgetCards = (node: Node) => {
      if (!(node instanceof HTMLElement)) return;
      const candidates = [
        ...(node.matches(cardSelector) ? [node] : []),
        ...node.querySelectorAll<HTMLElement>(cardSelector),
      ];
      candidates.forEach((card) => {
        cardCleanups.get(card)?.();
        cardCleanups.delete(card);
      });
    };
    document.querySelectorAll<HTMLElement>(cardSelector).forEach(enhanceCard);
    const cardObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach(discoverCards);
        record.removedNodes.forEach(forgetCards);
      });
    });
    cardObserver.observe(document.body, { childList: true, subtree: true });

    const progress = document.createElement("div");
    progress.className = "site-progress";
    document.body.appendChild(progress);

    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const value = height > 0 ? window.scrollY / height : 0;
      progress.style.setProperty("--scroll-progress", `${value * 100}%`);
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      progress.remove();
      cardObserver.disconnect();
      cardCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return (
    <div className="motion-interface" aria-hidden="true" />
  );
}

export function Entrance({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedMetric({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;

    let frame = 0;
    const start = performance.now();
    const duration = 950;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value]);

  return <span ref={ref} aria-label={`${value}`}>{reduceMotion ? value : count}</span>;
}
