import Image from "next/image";
import {
  SiPython, SiPhp, SiJavascript, SiHtml5, SiCss, SiC, SiCplusplus,
  SiGit, SiGithub, SiFigma, SiXampp,
} from "react-icons/si";
import { Database, Brain, Network, MessageSquareText, ChartColumn, Lightbulb, CodeXml, Palette } from "lucide-react";
import type { ComponentType } from "react";

type Logo = [ComponentType<{ className?: string }>, string];

const LOGOS: Record<string, Logo> = {
  python: [SiPython, "#3776AB"], php: [SiPhp, "#777BB4"],
  javascript: [SiJavascript, "#b59f00"], html: [SiHtml5, "#E34F26"],
  css: [SiCss, "#663399"], c: [SiC, "#5c6bc0"], "c++": [SiCplusplus, "#00599C"],
  sql: [Database, "#0f766e"], git: [SiGit, "#F05032"], github: [SiGithub, "#181717"],
  figma: [SiFigma, "#F24E1E"], xampp: [SiXampp, "#FB7A24"],
  "vs code": [CodeXml, "#007ACC"], canva: [Palette, "#00a3ad"],
  "machine learning": [Brain, "#7c3aed"], "deep learning": [Network, "#be185d"],
  nlp: [MessageSquareText, "#0369a1"], "data analysis": [ChartColumn, "#047857"],
  "explainable ai": [Lightbulb, "#b45309"],
};

type SkillLogoProps = {
  name: string;
  icon: string | null;
  size: "sm" | "md";
};

const PALETTE = [
  "#3776AB",
  "#E34F26",
  "#2B8FB5",
  "#7C5CFF",
  "#0E8FA3",
  "#D9822B",
  "#2E7D5B",
  "#C2410C",
];

function colorFor(name: string): string {
  let total = 0;
  for (let i = 0; i < name.length; i++) {
    total += name.charCodeAt(i);
  }
  return PALETTE[total % PALETTE.length];
}

function initialsFor(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9 ]/g, " ").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }

  return cleaned.slice(0, 2).toUpperCase();
}

export default function SkillLogo(props: SkillLogoProps) {
  const { name, icon, size } = props;

  const isImage = icon
    ? icon.startsWith("http://") || icon.startsWith("https://")
    : false;

  const boxClass =
    size === "md"
      ? "h-14 w-14 rounded-xl text-lg"
      : "h-6 w-6 rounded-md text-[10px]";
  const padClass = size === "md" ? "p-2.5" : "p-1";

  if (isImage && icon) {
    return (
      <span
        className={
          "relative flex shrink-0 items-center justify-center overflow-hidden bg-white " +
          boxClass
        }
      >
        <Image
          src={icon}
          alt={name}
          fill
          unoptimized
          sizes="56px"
          className={"object-contain " + padClass}
        />
      </span>
    );
  }

  const logo = LOGOS[name.trim().toLowerCase()];
  if (logo) {
    const [Icon, color] = logo;
    return (
      <span className={"flex shrink-0 items-center justify-center bg-white " + boxClass} style={{ color }}>
        <Icon className={size === "md" ? "h-8 w-8" : "h-4 w-4"} />
      </span>
    );
  }

  return (
    <span
      className={
        "flex shrink-0 items-center justify-center font-heading font-bold text-white " +
        boxClass
      }
      style={{ backgroundColor: colorFor(name) }}
    >
      {initialsFor(name)}
    </span>
  );
}