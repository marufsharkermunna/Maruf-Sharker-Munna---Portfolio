-- Run once in Supabase SQL Editor to enable the expanded Admin → Theme palette.
alter table public.settings add column if not exists section_about_color text not null default '#0369a1';
alter table public.settings add column if not exists section_skills_color text not null default '#0f766e';
alter table public.settings add column if not exists section_projects_color text not null default '#0d7a6f';
alter table public.settings add column if not exists section_experience_color text not null default '#047857';
alter table public.settings add column if not exists section_education_color text not null default '#b45309';
alter table public.settings add column if not exists section_research_color text not null default '#be185d';
alter table public.settings add column if not exists section_awards_color text not null default '#92610a';
alter table public.settings add column if not exists glow_color_1 text not null default '#14b8a6';
alter table public.settings add column if not exists glow_color_2 text not null default '#f2b84b';
alter table public.settings add column if not exists glow_color_3 text not null default '#0e7490';
