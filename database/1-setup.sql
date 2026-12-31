-- Portfolio database setup.
-- Run once, in a NEW Supabase project, AFTER creating your admin user.

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_primary boolean not null default false
);
alter table admins enable row level security;

do $$
declare
  primary_admin_id uuid;
begin
  select id into primary_admin_id
  from auth.users
  where lower(email) = 'marufsharkermunna@gmail.com'
  order by created_at
  limit 1;

  if primary_admin_id is null then
    raise exception 'Create the Supabase Auth user marufsharkermunna@gmail.com before running this setup.';
  end if;

  insert into public.admins (user_id, is_primary)
  values (primary_admin_id, true);
end $$;

create function is_admin() returns boolean
language sql security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create function is_primary_admin() returns boolean
language sql security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid() and is_primary) $$;
revoke all on function public.is_primary_admin() from public;
grant execute on function public.is_primary_admin() to authenticated;

create table profile (
  id uuid primary key default gen_random_uuid(),
  full_name text, title text, short_intro text, about_text text,
  translations jsonb not null default '{}'::jsonb,
  current_focus text, career_direction text, email text,
  linkedin_url text, github_url text, resume_url text, profile_image_url text,
  google_scholar_url text, researchgate_url text,
  social_links jsonb not null default '[]'::jsonb,
  availability_text text, show_availability boolean default false,
  currently_learning text[] default '{}',
  updated_at timestamptz default now(), created_at timestamptz default now()
);

create table skills (
  id uuid primary key default gen_random_uuid(),
  name text not null, category text, icon text, image_url text,
  translations jsonb not null default '{}'::jsonb,
  is_core boolean default false, sort_order int default 0,
  created_at timestamptz default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text unique not null,
  translations jsonb not null default '{}'::jsonb,
  short_description text, description text, image_url text,
  github_url text, live_url text, featured boolean default false,
  technologies text[] default '{}', sort_order int default 0,
  created_at timestamptz default now()
);

create table experience (
  id uuid primary key default gen_random_uuid(),
  position text not null, organization text, location text,
  translations jsonb not null default '{}'::jsonb,
  start_date date, end_date date, currently_working boolean default false,
  description text, image_url text, technologies text[] default '{}',
  sort_order int default 0, created_at timestamptz default now()
);

create table education (
  id uuid primary key default gen_random_uuid(),
  degree text not null, institution text, location text,
  translations jsonb not null default '{}'::jsonb,
  start_date date, end_date date, major text, minor text, result text,
  description text, image_url text, sort_order int default 0,
  created_at timestamptz default now()
);

create table research (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, publication_type text, conference text,
  translations jsonb not null default '{}'::jsonb,
  publication_date date, authors text, paper_url text, certificate_url text,
  image_url text, featured boolean default false, sort_order int default 0,
  created_at timestamptz default now()
);

create table certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null, issuer text, issue_date date, credential_url text,
  translations jsonb not null default '{}'::jsonb,
  image_url text, pdf_url text, description text,
  type text default 'certification', sort_order int default 0,
  created_at timestamptz default now()
);

create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text,
  translations jsonb not null default '{}'::jsonb,
  event_date date, location text, link_url text,
  sort_order int default 0, created_at timestamptz default now()
);

create table news (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text, link_url text,
  translations jsonb not null default '{}'::jsonb,
  published_at timestamptz default now(), created_at timestamptz default now()
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text, pdf_url text not null,
  created_at timestamptz default now()
);

-- Web search results waiting for your approval (only you can see these).
create table pending_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text, source_url text,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) <= 100),
  email text not null check (length(email) <= 200),
  body text not null check (length(body) <= 3000),
  created_at timestamptz default now()
);

-- Security: everyone can read public content, only you can change it.
do $$
declare t text;
begin
  foreach t in array array['profile','skills','projects','experience','education',
    'research','certifications','events','news','documents'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('create policy "admin write" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

alter table pending_updates enable row level security;
create policy "admin only" on pending_updates for all to authenticated
  using (is_admin()) with check (is_admin());

alter table messages enable row level security;
create policy "anyone can send" on messages for insert with check (true);
create policy "admin read" on messages for select to authenticated using (is_admin());
create policy "admin delete" on messages for delete to authenticated using (is_admin());

-- Explicit table access for the API roles (RLS above still applies).
grant select on profile, skills, projects, experience, education, research,
  certifications, events, news, documents to anon, authenticated;
grant insert, update, delete on profile, skills, projects, experience, education,
  research, certifications, events, news, documents to authenticated;
grant select, insert, update, delete on pending_updates to authenticated;
grant insert on messages to anon, authenticated;
grant select, delete on messages to authenticated;

-- File storage for pictures and PDFs.
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true);

create policy "admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-media' and is_admin());
create policy "admin select" on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-media' and is_admin());
create policy "admin update" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-media' and is_admin());
create policy "admin remove" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-media' and is_admin());
-- Part 2
-- Adds the Film & Writing section and the visitor counter.

create table films (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text, image_url text, pdf_url text,
  translations jsonb not null default '{}'::jsonb,
  kind text default 'screenplay', award text, organization text,
  award_date date, link_url text, sort_order int default 0,
  created_at timestamptz default now()
);
alter table films enable row level security;
create policy "public read" on films for select using (true);
create policy "admin write" on films for all to authenticated
  using (is_admin()) with check (is_admin());
grant select on films to anon, authenticated;
grant insert, update, delete on films to authenticated;

-- One row per day. Visitors can only add to the count through add_visit().
create table visits (day date primary key, total int not null default 0);
alter table visits enable row level security;

create function add_visit() returns bigint
language sql security definer set search_path = public as
$$
  insert into visits (day, total)
  values ((now() at time zone 'Asia/Dhaka')::date, 1)
  on conflict (day) do update set total = visits.total + 1;
  select coalesce(sum(total), 0) from visits;
$$;
grant execute on function add_visit() to anon, authenticated;
