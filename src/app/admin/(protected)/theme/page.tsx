"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type ThemeSettings = {
  color1: string;
  color2: string;
  background_color: string;
  surface_color: string;
  text_color: string;
  muted_color: string;
  border_color: string;
  content_options: {
    first_featured: boolean;
    card_shape: "rounded" | "soft" | "square";
    card_size: "compact" | "balanced" | "large";
    live_border: boolean;
    visible_projects: number;
    visible_certifications: number;
    visible_writing: number;
  };
  photo_frame_color: string;
  photo_accent_color: string;
  photo_aspect: string;
  photo_radius: string;
  photo_frame_style: string;
  photo_show_label: boolean;
  photo_motion_enabled: boolean;
  photo_card_size: string;
  photo_position: string;
  photo_border_enabled: boolean;
  photo_light_style: string;
  site_motion_enabled: boolean;
  site_3d_enabled: boolean;
  site_lighting_enabled: boolean;
  section_about_color: string;
  section_skills_color: string;
  section_projects_color: string;
  section_experience_color: string;
  section_education_color: string;
  section_research_color: string;
  section_awards_color: string;
  glow_color_1: string;
  glow_color_2: string;
  glow_color_3: string;
  dark_background_color: string;
  dark_surface_color: string;
  dark_text_color: string;
  dark_muted_color: string;
  dark_border_color: string;
};

const DEFAULT_THEME: ThemeSettings = {
  color1: "#0f766e",
  color2: "#f59e0b",
  background_color: "#f4f9f8",
  surface_color: "#ffffff",
  text_color: "#0b2b2a",
  muted_color: "#426361",
  border_color: "#a8b8b5",
  content_options: {
    first_featured: true,
    card_shape: "rounded",
    card_size: "balanced",
    live_border: false,
    visible_projects: 6,
    visible_certifications: 8,
    visible_writing: 6,
  },
  photo_frame_color: "#0f766e",
  photo_accent_color: "#f59e0b",
  photo_aspect: "4 / 5",
  photo_radius: "20px",
  photo_frame_style: "depth",
  photo_show_label: true,
  photo_motion_enabled: true,
  photo_card_size: "standard",
  photo_position: "center 26%",
  photo_border_enabled: true,
  photo_light_style: "single",
  site_motion_enabled: true,
  site_3d_enabled: true,
  site_lighting_enabled: true,
  section_about_color: "#0369a1",
  section_skills_color: "#0f766e",
  section_projects_color: "#0d7a6f",
  section_experience_color: "#047857",
  section_education_color: "#b45309",
  section_research_color: "#be185d",
  section_awards_color: "#92610a",
  glow_color_1: "#14b8a6",
  glow_color_2: "#f2b84b",
  glow_color_3: "#0e7490",
  dark_background_color: "#061615",
  dark_surface_color: "#0c2423",
  dark_text_color: "#e3f4f1",
  dark_muted_color: "#9fc3bf",
  dark_border_color: "#ffffff",
};

type ColorKey = keyof Pick<ThemeSettings,
  | "color1" | "color2" | "background_color" | "surface_color" | "text_color" | "muted_color" | "border_color"
  | "photo_frame_color" | "photo_accent_color"
  | "section_about_color" | "section_skills_color" | "section_projects_color" | "section_experience_color"
  | "section_education_color" | "section_research_color" | "section_awards_color"
  | "glow_color_1" | "glow_color_2" | "glow_color_3"
>;

const LIGHT_COLOR_FIELDS: { key: ColorKey; label: string }[] = [
  { key: "background_color", label: "Light mode background" },
  { key: "surface_color", label: "Light mode cards and surfaces" },
  { key: "text_color", label: "Light mode main text" },
  { key: "muted_color", label: "Light mode secondary text" },
  { key: "border_color", label: "Light mode borders" },
];

const SHARED_COLOR_FIELDS: { key: ColorKey; label: string }[] = [
  { key: "color1", label: "Primary accent" },
  { key: "color2", label: "Secondary accent" },
  { key: "section_about_color", label: "About section" },
  { key: "section_skills_color", label: "Skills section" },
  { key: "section_projects_color", label: "Projects section" },
  { key: "section_experience_color", label: "Experience section" },
  { key: "section_education_color", label: "Education section" },
  { key: "section_research_color", label: "Research section" },
  { key: "section_awards_color", label: "Awards section" },
  { key: "glow_color_1", label: "Ambient glow 1" },
  { key: "glow_color_2", label: "Ambient glow 2" },
  { key: "glow_color_3", label: "Ambient glow 3" },
  { key: "photo_frame_color", label: "Photo frame" },
  { key: "photo_accent_color", label: "Photo frame highlight" },
];

const DARK_COLOR_FIELDS: { key: keyof Pick<ThemeSettings,
  "dark_background_color" | "dark_surface_color" | "dark_text_color" | "dark_muted_color" | "dark_border_color"
>; label: string }[] = [
  { key: "dark_background_color", label: "Dark page background" },
  { key: "dark_surface_color", label: "Dark cards and surfaces" },
  { key: "dark_text_color", label: "Dark main text" },
  { key: "dark_muted_color", label: "Dark secondary text" },
  { key: "dark_border_color", label: "Dark borders" },
];

export default function ThemePage() {
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    createClient().from("settings").select("*").eq("id", 1).maybeSingle().then(({ data, error }) => {
      if (error) setMsg(error.message);
      else if (data) setTheme({
        ...DEFAULT_THEME,
        ...data,
        content_options: {
          ...DEFAULT_THEME.content_options,
          ...(data.content_options && typeof data.content_options === "object" ? data.content_options : {}),
        },
      });
      setLoading(false);
    });
  }, []);

  function update<K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) {
    setTheme((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    const { error } = await createClient().from("settings").upsert({ id: 1, ...theme });
    setMsg(error
      ? `${error.message} If theme columns are missing, run database/5-theme-customization.sql through database/9-photo-light-options.sql in Supabase.`
      : "Theme saved. Refresh the portfolio to see all changes.");
    setSaving(false);
  }

  const previewStyle = {
    "--preview-photo-radius": theme.photo_radius,
    "--preview-photo-frame": theme.photo_frame_color,
    "--preview-photo-accent": theme.photo_accent_color,
    "--preview-photo-aspect": theme.photo_aspect,
    "--preview-photo-position": theme.photo_position,
    "--preview-photo-card-width": theme.photo_card_size === "compact" ? "13rem" : theme.photo_card_size === "large" ? "17rem" : "15rem",
    "--preview-photo-light-aspect": theme.photo_frame_style === "circle" ? "1 / 1" : theme.photo_aspect,
    "--preview-background": theme.background_color,
    "--preview-surface": theme.surface_color,
    "--preview-text": theme.text_color,
    "--preview-muted": theme.muted_color,
    "--preview-border": theme.border_color,
    "--preview-primary": theme.color1,
    "--preview-secondary": theme.color2,
    backgroundColor: theme.surface_color,
    color: theme.text_color,
  } as React.CSSProperties & Record<`--${string}`, string>;
  const darkPreviewStyle = {
    backgroundColor: theme.dark_surface_color,
    color: theme.dark_text_color,
    borderColor: `${theme.dark_border_color}33`,
  } as React.CSSProperties;

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-5 py-8 text-neutral-900 md:px-8 md:py-10">
      <header className="rounded-3xl bg-neutral-950 p-6 text-white md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">Portfolio appearance</p>
        <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">Theme studio</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">Customize the page background, section colors, accents, ambient graphics and profile photo card without editing code.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
            <h2 className="font-heading text-lg font-bold">Content cards</h2>
            <p className="mt-1 text-sm text-neutral-500">Control featured-first order, card dimensions, visible item count and live borders.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Card shape
                <select className="input" value={theme.content_options.card_shape} onChange={(event) => update("content_options", { ...theme.content_options, card_shape: event.target.value as "rounded" | "soft" | "square" })}>
                  <option value="rounded">Large rounded</option>
                  <option value="soft">Soft corners</option>
                  <option value="square">Square / crisp</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Card size
                <select className="input" value={theme.content_options.card_size} onChange={(event) => update("content_options", { ...theme.content_options, card_size: event.target.value as "compact" | "balanced" | "large" })}>
                  <option value="compact">Compact</option>
                  <option value="balanced">Balanced</option>
                  <option value="large">Large</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Projects shown
                <input className="input" type="number" min="1" max="24" value={theme.content_options.visible_projects} onChange={(event) => update("content_options", { ...theme.content_options, visible_projects: Number(event.target.value) })} />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Certifications shown
                <input className="input" type="number" min="1" max="30" value={theme.content_options.visible_certifications} onChange={(event) => update("content_options", { ...theme.content_options, visible_certifications: Number(event.target.value) })} />
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Writing/Book cards shown
                <input className="input" type="number" min="1" max="30" value={theme.content_options.visible_writing} onChange={(event) => update("content_options", { ...theme.content_options, visible_writing: Number(event.target.value) })} />
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={theme.content_options.first_featured} onChange={(event) => update("content_options", { ...theme.content_options, first_featured: event.target.checked })} />
                  Featured cards show first
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={theme.content_options.live_border} onChange={(event) => update("content_options", { ...theme.content_options, live_border: event.target.checked })} />
                  Live glowing card border
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
            <h2 className="font-heading text-lg font-bold">Site color palette</h2>
            <p className="mt-1 text-sm text-neutral-500">Customize Light and Dark mode palettes separately. Accent, section, glow and photo colors are shared by both modes.</p>
            <h3 className="mt-5 font-heading text-base font-bold">Light mode colors</h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {LIGHT_COLOR_FIELDS.map(({ key, label }) => (
                <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3 text-sm font-medium">
                  <span>{label}<small className="mt-1 block font-mono text-xs font-normal text-neutral-500">{theme[key]}</small></span>
                  <input
                    type="color"
                    aria-label={label}
                    value={theme[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className="h-9 w-12 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
            <h3 className="mt-7 font-heading text-base font-bold">Shared accents and effects</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {SHARED_COLOR_FIELDS.map(({ key, label }) => (
                <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3 text-sm font-medium">
                  <span>{label}<small className="mt-1 block font-mono text-xs font-normal text-neutral-500">{theme[key]}</small></span>
                  <input
                    type="color"
                    aria-label={label}
                    value={theme[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className="h-9 w-12 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
            <h3 className="mt-7 font-heading text-base font-bold">Dark mode colors</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {DARK_COLOR_FIELDS.map(({ key, label }) => (
                <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3 text-sm font-medium">
                  <span>{label}<small className="mt-1 block font-mono text-xs font-normal text-neutral-500">{theme[key]}</small></span>
                  <input
                    type="color"
                    aria-label={label}
                    value={theme[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className="h-9 w-12 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
            <h2 className="font-heading text-lg font-bold">Profile photo card</h2>
            <p className="mt-1 text-sm text-neutral-500">Adjust photo shape, frame look and its information label.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium">
                Photo card size
                <select className="input" value={theme.photo_card_size} onChange={(event) => update("photo_card_size", event.target.value)}>
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="large">Large</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Photo shape
                <select className="input" value={theme.photo_aspect} onChange={(event) => update("photo_aspect", event.target.value)}>
                  <option value="4 / 5">Portrait 4:5</option>
                  <option value="3 / 4">Portrait 3:4</option>
                  <option value="1 / 1">Square 1:1</option>
                  <option value="3 / 2">Landscape 3:2</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Photo focus
                <select className="input" value={theme.photo_position} onChange={(event) => update("photo_position", event.target.value)}>
                  <option value="center 20%">Upper</option>
                  <option value="center 26%">Upper center</option>
                  <option value="center 35%">Center</option>
                  <option value="center 50%">Lower center</option>
                  <option value="center 65%">Lower</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Corner roundness
                <select className="input" value={theme.photo_radius} onChange={(event) => update("photo_radius", event.target.value)}>
                  <option value="12px">Subtle</option>
                  <option value="16px">Small</option>
                  <option value="20px">Balanced</option>
                  <option value="28px">Rounded</option>
                  <option value="36px">Extra rounded</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Frame style
                <select className="input" value={theme.photo_frame_style} onChange={(event) => update("photo_frame_style", event.target.value)}>
                  <option value="depth">Offset 3D frame</option>
                  <option value="minimal">Minimal</option>
                  <option value="glow">Soft glow</option>
                  <option value="outline">Bold outline</option>
                  <option value="neon">Neon gradient</option>
                  <option value="glass">Glass effect</option>
                  <option value="classic">Classic double frame</option>
                  <option value="polaroid">Polaroid card</option>
                  <option value="circle">Circle photo frame</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-medium">
                Animated lighting line
                <select className="input" value={theme.photo_light_style} onChange={(event) => update("photo_light_style", event.target.value)}>
                  <option value="single">Single orbit</option>
                  <option value="double">Double orbit</option>
                  <option value="dashed">Dashed orbit</option>
                  <option value="pulse">Pulsing ring</option>
                  <option value="sweep">Light sweep</option>
                  <option value="none">No lighting line</option>
                </select>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={theme.photo_show_label} onChange={(event) => update("photo_show_label", event.target.checked)} />
                  Show name and title on photo
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={theme.photo_border_enabled} onChange={(event) => update("photo_border_enabled", event.target.checked)} />
                  Show photo frame border
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={theme.photo_motion_enabled} onChange={(event) => update("photo_motion_enabled", event.target.checked)} />
                  Enable 3D tilt and lighting
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
            <h2 className="font-heading text-lg font-bold">Website motion & lighting</h2>
            <p className="mt-1 text-sm text-neutral-500">Control ambient light, 3D card tilt and motion throughout the site.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4 text-sm font-medium">
                <input type="checkbox" checked={theme.site_motion_enabled} onChange={(event) => update("site_motion_enabled", event.target.checked)} />
                <span>Enable site-wide motion<small className="mt-1 block font-normal text-neutral-500">Scroll reveals and animated background elements.</small></span>
              </label>
              <label className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4 text-sm font-medium">
                <input type="checkbox" checked={theme.site_3d_enabled} onChange={(event) => update("site_3d_enabled", event.target.checked)} />
                <span>Enable 3D card tilt<small className="mt-1 block font-normal text-neutral-500">Cards respond to pointer movement.</small></span>
              </label>
              <label className="flex items-start gap-3 rounded-xl border border-neutral-200 p-4 text-sm font-medium">
                <input type="checkbox" checked={theme.site_lighting_enabled} onChange={(event) => update("site_lighting_enabled", event.target.checked)} />
                <span>Enable ambient lighting<small className="mt-1 block font-normal text-neutral-500">Cursor glow and animated light effects.</small></span>
              </label>
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-2xl border border-neutral-200 bg-white p-5">
          <div>
            <h2 className="font-heading text-lg font-bold">Light mode preview</h2>
            <div className="mt-3 rounded-2xl border p-4" style={previewStyle}>
              <div className="flex items-center justify-between rounded-xl border p-3" style={{ backgroundColor: "var(--preview-background)", borderColor: "var(--preview-border)" }}>
                <strong className="text-sm">Maruf Sharker Munna</strong>
                <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ backgroundColor: "var(--preview-primary)" }}>Contact</span>
              </div>
              <div className="mt-3 rounded-xl border p-4" style={{ backgroundColor: "var(--preview-background)", borderColor: "var(--preview-border)" }}>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--preview-secondary)" }}>Portfolio section</p>
                <p className="mt-1 font-heading text-lg font-bold">Your selected theme</p>
                <p className="mt-1 text-xs" style={{ color: "var(--preview-muted)" }}>Background, text, cards and accent colors preview.</p>
              </div>
              <div className="mt-3 h-2 rounded-full" style={{ background: "linear-gradient(90deg, var(--preview-primary), var(--preview-secondary))" }} />
            </div>
            <div className="mt-3 rounded-2xl border p-4" style={darkPreviewStyle}>
              <div className="rounded-xl border p-3" style={{ backgroundColor: theme.dark_background_color, borderColor: `${theme.dark_border_color}33` }}>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.color2 }}>Dark mode preview</p>
                <p className="mt-1 font-heading text-lg font-bold">Dark appearance</p>
                <p className="mt-1 text-xs" style={{ color: theme.dark_muted_color }}>Dark background and text colors.</p>
              </div>
              <div className="mt-3 h-2 rounded-full" style={{ background: `linear-gradient(90deg, ${theme.color1}, ${theme.color2})` }} />
            </div>
          </div>
          <div>
          <h2 className="font-heading text-lg font-bold">Live photo preview</h2>
          <div className={`theme-photo-preview theme-photo-preview-${theme.photo_frame_style} ${theme.photo_border_enabled ? "" : "theme-photo-preview-borderless"}`} style={previewStyle}>
            {theme.photo_motion_enabled && theme.photo_light_style !== "none" && (
              <>
                <span className={`theme-photo-orbit theme-photo-orbit-${theme.photo_light_style}`} aria-hidden="true" />
                {theme.photo_light_style === "double" && <span className="theme-photo-orbit theme-photo-orbit-secondary" aria-hidden="true" />}
              </>
            )}
            <div className="theme-photo-preview-image">
              <img src="/profile.jpg" alt="Profile card preview" />
            </div>
            {theme.photo_show_label && (
              <div className="theme-photo-preview-caption">
                <span className="theme-photo-preview-mark" />
                <div><strong>Maruf Sharker Munna</strong><span>SOFTWARE ENGINEER</span></div>
              </div>
            )}
          </div>
          <p className="mt-3 text-xs leading-5 text-neutral-500">Preview shows the frame, crop and label style selected above.</p>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={save} disabled={loading || saving} className="rounded-full bg-neutral-950 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
          {saving ? "Saving…" : "Save appearance"}
        </button>
        {loading && <span className="text-sm text-neutral-500">Loading saved settings…</span>}
        {msg && <p role="status" className="text-sm text-neutral-600">{msg}</p>}
      </div>
    </main>
  );
}
