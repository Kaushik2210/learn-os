-- OS SmartLearn — core schema
-- Run this in the Supabase SQL editor for your project.

-- Profiles: one row per authenticated user, created automatically on signup.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Unit progress: append-only completion log, synced immediately on completion.
create table if not exists public.unit_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  unit_slug text not null,
  lesson_slug text not null,
  xp_earned integer not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, unit_slug, lesson_slug)
);

alter table public.unit_progress enable row level security;

create policy "Users can read their own progress"
  on public.unit_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert their own progress"
  on public.unit_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own progress"
  on public.unit_progress for update
  using (auth.uid() = user_id);

-- Aggregated stats: total XP, level, streaks — derived from unit_progress.
create table if not exists public.user_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_xp integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_active_date date,
  updated_at timestamptz not null default now()
);

alter table public.user_stats enable row level security;

create policy "Stats are publicly readable"
  on public.user_stats for select
  using (true);

create policy "Users can update their own stats"
  on public.user_stats for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Badge catalog (static reference data).
create table if not exists public.badges (
  id bigint generated always as identity primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  icon text not null
);

create table if not exists public.user_badges (
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_id bigint not null references public.badges (id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

alter table public.user_badges enable row level security;

create policy "Badges are publicly readable"
  on public.user_badges for select
  using (true);

create policy "Users can unlock their own badges"
  on public.user_badges for insert
  with check (auth.uid() = user_id);

-- Public leaderboard view: username + public stats only, rankable.
create or replace view public.leaderboard as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  s.total_xp,
  s.current_streak,
  s.longest_streak,
  rank() over (order by s.total_xp desc) as rank
from public.user_stats s
join public.profiles p on p.id = s.user_id
order by s.total_xp desc;
