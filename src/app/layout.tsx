import type { Metadata } from "next";
import { Manrope, Sora, JetBrains_Mono, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import ChatBot from "@/components/ChatBot";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase-server";
import { normalizeUrl } from "@/lib/url";
import { MotionInterface } from "@/components/home/Widgets";
import { localizeRecord } from "@/lib/i18n";
import { getSiteLanguage } from "@/lib/site-language";

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--nf-body",
  display: "swap",
});

const headingFont = Sora({
  subsets: ["latin"],
  variable: "--nf-heading",
  display: "swap",
});

const codeFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--nf-code",
  display: "swap",
});

const bengaliFont = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--nf-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Maruf Sharker Munna — Software Engineer",
  description:
    "Portfolio of Maruf Sharker Munna: software, data science, research and screenwriting.",
  icons: { icon: "/logo.svg" },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language = await getSiteLanguage();
  const supabase = await createClient();
  const result = await supabase
    .from("profile")
    .select("*")
    .limit(1)
    .maybeSingle();
  const { data: theme } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();

  const profile = result.data ? localizeRecord(result.data, language) : null;
  const color = (value: string | null | undefined, fallback: string) =>
    value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  const option = (value: string | null | undefined, allowed: string[], fallback: string) =>
    value && allowed.includes(value) ? value : fallback;
  const themeCss = `:root{--theme-bg:${color(theme?.background_color, "#f4f9f8")};--theme-card:${color(theme?.surface_color, "#ffffff")};--theme-ink:${color(theme?.text_color, "#0b2b2a")};--theme-soft:${color(theme?.muted_color, "#426361")};--theme-line:${color(theme?.border_color, "#a8b8b5")}55;--theme-dark-bg:${color(theme?.dark_background_color, "#061615")};--theme-dark-card:${color(theme?.dark_surface_color, "#0c2423")};--theme-dark-ink:${color(theme?.dark_text_color, "#e3f4f1")};--theme-dark-soft:${color(theme?.dark_muted_color, "#9fc3bf")};--theme-dark-line:${color(theme?.dark_border_color, "#ffffff")}24;--c1:${color(theme?.color1, "#0f766e")};--c2:${color(theme?.color2, "#f59e0b")};--theme-section-about:${color(theme?.section_about_color, "#0369a1")};--theme-section-skills:${color(theme?.section_skills_color, "#0f766e")};--theme-section-projects:${color(theme?.section_projects_color, "#0d7a6f")};--theme-section-experience:${color(theme?.section_experience_color, "#047857")};--theme-section-education:${color(theme?.section_education_color, "#b45309")};--theme-section-research:${color(theme?.section_research_color, "#be185d")};--theme-section-awards:${color(theme?.section_awards_color, "#92610a")};--theme-glow-1:${color(theme?.glow_color_1, "#14b8a6")};--theme-glow-2:${color(theme?.glow_color_2, "#f2b84b")};--theme-glow-3:${color(theme?.glow_color_3, "#0e7490")};--photo-frame-color:${color(theme?.photo_frame_color, "#0f766e")};--photo-accent-color:${color(theme?.photo_accent_color, "#f59e0b")};--photo-radius:${option(theme?.photo_radius, ["12px", "16px", "20px", "28px", "36px"], "20px")};--photo-aspect:${option(theme?.photo_aspect, ["4 / 5", "1 / 1", "3 / 4", "3 / 2"], "4 / 5")}}`;
  const siteEffects = [
    theme?.site_motion_enabled === false ? "site-motion-off" : "",
    theme?.site_3d_enabled === false ? "site-3d-off" : "",
    theme?.site_lighting_enabled === false ? "site-lighting-off" : "",
  ].filter(Boolean).join(" ");

  const githubUrl = profile ? normalizeUrl(profile.github_url) : null;
  const linkedinUrl = profile ? normalizeUrl(profile.linkedin_url) : null;
  const resumeUrl = profile ? normalizeUrl(profile.resume_url) : null;
  const googleScholarUrl = profile
    ? normalizeUrl(profile.google_scholar_url)
    : null;
  const researchgateUrl = profile
    ? normalizeUrl(profile.researchgate_url)
    : null;

  return (
    <html lang={language} suppressHydrationWarning>
      <body
        className={`${bodyFont.variable} ${headingFont.variable} ${codeFont.variable} ${bengaliFont.variable} ${siteEffects} font-sans bg-page text-ink antialiased min-h-screen`}
      >
        <style>{themeCss}</style>
        <ThemeProvider>
          <MotionInterface />
          <ChatBot initialSiteLanguage={language === "bn" ? "bn-BD" : "en-US"} />
          <Navbar
            fullName={profile ? profile.full_name : null}
            githubUrl={githubUrl}
            linkedinUrl={linkedinUrl}
            resumeUrl={resumeUrl}
            language={language}
          />
          {children}
          <Footer
            fullName={profile ? profile.full_name : null}
            title={profile ? profile.title : null}
            githubUrl={profile ? normalizeUrl(profile.github_url) : null}
            linkedinUrl={profile ? normalizeUrl(profile.linkedin_url) : null}
            googleScholarUrl={googleScholarUrl}
            researchgateUrl={researchgateUrl}
            language={language}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}