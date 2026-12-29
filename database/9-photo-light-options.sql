-- Run once in Supabase SQL Editor to enable photo frame border and lighting-line options.
alter table public.settings add column if not exists photo_border_enabled boolean not null default true;
alter table public.settings add column if not exists photo_light_style text not null default 'single';
