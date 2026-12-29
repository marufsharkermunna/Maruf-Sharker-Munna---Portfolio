-- Run once in Supabase SQL Editor to enable Admin → Theme motion and photo card options.
alter table public.settings add column if not exists photo_card_size text not null default 'standard';
alter table public.settings add column if not exists photo_position text not null default 'center 26%';
alter table public.settings add column if not exists site_motion_enabled boolean not null default true;
alter table public.settings add column if not exists site_3d_enabled boolean not null default true;
alter table public.settings add column if not exists site_lighting_enabled boolean not null default true;
