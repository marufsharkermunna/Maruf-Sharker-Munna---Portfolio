-- Run once in Supabase SQL Editor to enable full Admin → Theme customization.
alter table public.settings add column if not exists background_color text not null default '#f4f9f8';
alter table public.settings add column if not exists surface_color text not null default '#ffffff';
alter table public.settings add column if not exists text_color text not null default '#0b2b2a';
alter table public.settings add column if not exists muted_color text not null default '#426361';
alter table public.settings add column if not exists border_color text not null default '#a8b8b5';
alter table public.settings add column if not exists photo_frame_color text not null default '#0f766e';
alter table public.settings add column if not exists photo_accent_color text not null default '#f59e0b';
alter table public.settings add column if not exists photo_aspect text not null default '4 / 5';
alter table public.settings add column if not exists photo_radius text not null default '20px';
alter table public.settings add column if not exists photo_frame_style text not null default 'depth';
alter table public.settings add column if not exists photo_show_label boolean not null default true;
alter table public.settings add column if not exists photo_motion_enabled boolean not null default true;
