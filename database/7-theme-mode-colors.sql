-- Run once in Supabase SQL Editor to enable separate Admin → Theme light/dark palettes.
alter table public.settings add column if not exists dark_background_color text not null default '#061615';
alter table public.settings add column if not exists dark_surface_color text not null default '#0c2423';
alter table public.settings add column if not exists dark_text_color text not null default '#e3f4f1';
alter table public.settings add column if not exists dark_muted_color text not null default '#9fc3bf';
alter table public.settings add column if not exists dark_border_color text not null default '#ffffff';
