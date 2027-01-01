-- Run once in Supabase SQL Editor after migrations 1 through 12.

alter table public.profile
  add column if not exists author_bio text,
  add column if not exists author_journey text;

alter table public.projects add column if not exists pdf_url text;
alter table public.skills add column if not exists pdf_url text;
alter table public.experience
  add column if not exists image_url text,
  add column if not exists pdf_url text;
alter table public.education
  add column if not exists image_url text,
  add column if not exists pdf_url text;
alter table public.research add column if not exists pdf_url text;
alter table public.news add column if not exists pdf_url text;
alter table public.events add column if not exists pdf_url text;
alter table public.films add column if not exists pdf_url text;

alter table public.posts
  add column if not exists publisher text,
  add column if not exists work_type text,
  add column if not exists status text,
  add column if not exists sort_order integer not null default 0;

alter table public.settings
  add column if not exists content_options jsonb not null default '{}'::jsonb;

update public.profile
set author_bio = coalesce(author_bio,
      'Maruf writes poetry, short fiction, drama, and screenplays. His work explores love, separation, memory, loneliness, social realities, and personal struggle through accessible language and visual storytelling.'),
    author_journey = coalesce(author_journey,
      'His interest in books grew through the World Literature Centre reading program during his school years. Receiving a reading-program award and meeting writer Anisul Hoque encouraged him to pursue writing; he dedicated his first short-story collection, Post Office, to Hoque.')
where author_bio is null or author_journey is null;

insert into public.posts (category, title, description, publisher, work_type, status, sort_order)
select 'book', seed.title, seed.description, seed.publisher, seed.work_type, seed.status, seed.sort_order
from (values
  ('Post Office (Postapish)', 'Maruf''s first book, dedicated to writer Anisul Hoque, whose encouragement helped inspire his writing journey.', 'Nab Sahitya Prakashani', 'Short-story collection', 'Published in 2024', 10),
  ('Cloud Maiden (Meghkonna)', 'Poems exploring love, separation, social realities, loneliness, and the emotions that often remain unspoken.', 'Aranya Prakashani', 'Poetry collection', 'Published in 2026', 20),
  ('Naked Mind (Nagnomostishko)', 'A forthcoming collection about love, time, identity, and the inner life.', 'Aranya Prakashani', 'Poetry collection', 'Forthcoming at the 2027 Amar Ekushey Book Fair', 30),
  ('Everything I Touch Becomes Sorrow', '', '', 'Poetry collection', 'Book title', 40),
  ('Word Magician (Shobdo Jadukor)', '', '', 'Forthcoming book', 'Upcoming', 50)
) as seed(title, description, publisher, work_type, status, sort_order)
where not exists (
  select 1 from public.posts existing
  where existing.category = 'book' and lower(existing.title) = lower(seed.title)
);

insert into public.posts (category, title, sort_order)
select 'writing', seed.title, seed.sort_order
from (values
  ('The Invincible (Aparajeyo)', 10),
  ('Aborton', 20),
  ('Shadow Play (Chhayabaji)', 30),
  ('Rhythm Break (Chhondopoton)', 40),
  ('Gamer', 50),
  ('The Elder Daughter (Boro Meye)', 60)
) as seed(title, sort_order)
where not exists (
  select 1 from public.posts existing
  where existing.category = 'writing' and lower(existing.title) = lower(seed.title)
);
