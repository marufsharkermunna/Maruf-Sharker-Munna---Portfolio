-- Run once in Supabase SQL Editor.
alter table posts add column if not exists featured boolean not null default false;
alter table posts add column if not exists award text;

