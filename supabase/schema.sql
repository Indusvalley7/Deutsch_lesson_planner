create extension if not exists pgcrypto;

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  lesson_date date not null unique,
  day_number integer not null,
  day_label text not null,
  date_label text not null,
  title text not null,
  category text not null check (category in ('daily-life', 'university', 'work-job')),
  usefulness text not null default 'high',
  status text not null default 'new' check (status in ('new', 'review', 'master', 'favorite')),
  phrase text not null,
  phrase_normalized text not null unique,
  meaning text not null,
  example text not null,
  example_meaning text not null,
  practice text not null,
  grammar_note text not null,
  why_it_matters text not null,
  audio_url text,
  audio_label text default 'German lesson audio',
  infographic jsonb,
  vocab jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_vocab (
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  word text not null,
  meaning text not null,
  normalized_word text not null unique,
  created_at timestamptz not null default now(),
  primary key (lesson_id, normalized_word)
);

create index if not exists lessons_category_idx on public.lessons(category);
create index if not exists lessons_lesson_date_idx on public.lessons(lesson_date desc);

create or replace function public.touch_lessons_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists lessons_touch_updated_at on public.lessons;
create trigger lessons_touch_updated_at
before update on public.lessons
for each row execute function public.touch_lessons_updated_at();

alter table public.lessons enable row level security;
alter table public.lesson_vocab enable row level security;

drop policy if exists lessons_read_public on public.lessons;
create policy lessons_read_public on public.lessons
for select using (true);

drop policy if exists lesson_vocab_read_public on public.lesson_vocab;
create policy lesson_vocab_read_public on public.lesson_vocab
for select using (true);
