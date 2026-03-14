-- Family Stories — Initial Schema
-- Run this in your Supabase SQL editor or via `supabase db push`

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ─── ancestors ────────────────────────────────────────────────────────────────
create table if not exists ancestors (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,
  name          text not null,
  birth_year    text,
  death_year    text,
  relationship  text,
  photo_url     text,
  fs_pid        text,       -- FamilySearch Person ID (nullable in Phase I)
  created_at    timestamptz default now()
);

create index on ancestors(user_id);

-- ─── documents ────────────────────────────────────────────────────────────────
create table if not exists documents (
  id            uuid primary key default gen_random_uuid(),
  ancestor_id   uuid references ancestors(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  file_name     text not null,
  file_url      text,       -- Supabase Storage URL (null in Phase I)
  file_type     text check (file_type in ('pdf', 'docx', 'txt')),
  parse_status  text check (parse_status in ('pending', 'processing', 'extracting', 'complete', 'failed')) default 'pending',
  created_at    timestamptz default now()
);

create index on documents(ancestor_id);
create index on documents(user_id);

-- ─── story_candidates ─────────────────────────────────────────────────────────
create table if not exists story_candidates (
  id            uuid primary key default gen_random_uuid(),
  document_id   uuid references documents(id) on delete cascade,
  ancestor_id   uuid references ancestors(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  title         text not null,
  summary       text,
  raw_excerpt   text,       -- source passage; generation never re-parses the document
  story_type    text check (story_type in ('profile', 'event')) default 'event',
  status        text check (status in ('pending', 'dismissed', 'generating', 'generated')) default 'pending',
  created_at    timestamptz default now()
);

create index on story_candidates(document_id);
create index on story_candidates(ancestor_id);
create index on story_candidates(user_id);
create index on story_candidates(status);

-- ─── stories ──────────────────────────────────────────────────────────────────
create table if not exists stories (
  id            uuid primary key default gen_random_uuid(),
  candidate_id  uuid references story_candidates(id) on delete set null,
  ancestor_id   uuid references ancestors(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  title         text not null,
  content       text not null,
  story_type    text check (story_type in ('profile', 'event')),
  created_at    timestamptz default now()
);

create index on stories(candidate_id);
create index on stories(ancestor_id);
create index on stories(user_id);

-- ─── story_images ─────────────────────────────────────────────────────────────
create table if not exists story_images (
  id            uuid primary key default gen_random_uuid(),
  story_id      uuid references stories(id) on delete cascade,
  image_url     text,
  prompt        text,
  position      int check (position between 1 and 3),
  placeholder   boolean default false,
  created_at    timestamptz default now()
);

create index on story_images(story_id);

-- ─── Phase II stubs (not built yet) ───────────────────────────────────────────
-- family_groups, family_group_members, shared_stories
-- Defined here so Phase II doesn't require a new migration for the core tables.

create table if not exists family_groups (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz default now()
);

create table if not exists family_group_members (
  group_id      uuid references family_groups(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete cascade,
  role          text check (role in ('admin', 'member')) default 'member',
  joined_at     timestamptz default now(),
  primary key (group_id, user_id)
);

create table if not exists shared_stories (
  id            uuid primary key default gen_random_uuid(),
  story_id      uuid references stories(id) on delete cascade,
  group_id      uuid references family_groups(id) on delete cascade,
  shared_by     uuid references auth.users(id) on delete set null,
  shared_at     timestamptz default now()
);

-- ─── Row-level security ───────────────────────────────────────────────────────
-- Enable RLS on all user-data tables so users only see their own data.

alter table ancestors        enable row level security;
alter table documents        enable row level security;
alter table story_candidates enable row level security;
alter table stories          enable row level security;
alter table story_images     enable row level security;

-- Policies: authenticated users see only their own rows
create policy "own ancestors"        on ancestors        for all using (auth.uid() = user_id);
create policy "own documents"        on documents        for all using (auth.uid() = user_id);
create policy "own candidates"       on story_candidates for all using (auth.uid() = user_id);
create policy "own stories"          on stories          for all using (auth.uid() = user_id);
create policy "own story_images"     on story_images     for all
  using (story_id in (select id from stories where user_id = auth.uid()));
