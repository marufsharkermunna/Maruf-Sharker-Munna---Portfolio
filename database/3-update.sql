-- Run once in Supabase SQL Editor (choose "Run without RLS" if asked).
do $u$
begin
  create table posts (
    id uuid primary key default gen_random_uuid(),
    category text not null default 'news',
    title text not null, description text, image_url text, link_url text,
    translations jsonb not null default '{}'::jsonb,
    video_url text, file_url text,
    published_at timestamptz not null default now()
  );
  create table settings (id int primary key, color1 text, color2 text);
  insert into settings values (1, '#6d28d9', '#f97316');
  alter table posts enable row level security;
  alter table settings enable row level security;
  create policy "public read" on posts for select using (true);
  create policy "public read" on settings for select using (true);
  create policy "admin write" on posts for all to authenticated using (is_admin()) with check (is_admin());
  create policy "admin write" on settings for all to authenticated using (is_admin()) with check (is_admin());
  grant select on posts, settings to anon, authenticated;
  grant insert, update, delete on posts, settings to authenticated;
  insert into posts (category, title, description, link_url)
    select 'film', title, concat_ws(' · ', award, organization), link_url from films;
  insert into posts (category, title, description)
    values ('book', 'মেঘকন্যা', 'Bengali poetry book. Aronno Prokashoni.');
end
$u$;
