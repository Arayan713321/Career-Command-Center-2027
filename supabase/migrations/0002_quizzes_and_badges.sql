-- ==============================================================================
-- Career Command Center 2027 — Phase 3: Quizzes & Earned Badges Migration
-- Safe additive migration: never drops or modifies existing tables/data.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- 1. quiz_attempts
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_slug text not null,
  score_pct integer not null check (score_pct between 0 and 100),
  passed boolean not null default false,
  weak_topics text[] not null default '{}',
  answers_json jsonb not null default '[]'::jsonb,
  attempted_at timestamptz not null default now()
);

-- 2. user_badges
create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_slug text not null,
  earned_at timestamptz not null default now(),
  evidence text,
  unique(user_id, badge_slug)
);

-- Indexes
create index if not exists idx_quiz_attempts_user_track on public.quiz_attempts(user_id, track_slug, attempted_at desc);
create index if not exists idx_user_badges_user on public.user_badges(user_id);

-- Strict Row Level Security (auth.uid() = user_id)
alter table public.quiz_attempts enable row level security;
alter table public.user_badges enable row level security;

drop policy if exists quiz_attempts_select_own on public.quiz_attempts;
drop policy if exists quiz_attempts_insert_own on public.quiz_attempts;
drop policy if exists quiz_attempts_delete_own on public.quiz_attempts;
create policy quiz_attempts_select_own on public.quiz_attempts for select using (auth.uid() = user_id);
create policy quiz_attempts_insert_own on public.quiz_attempts for insert with check (auth.uid() = user_id);
create policy quiz_attempts_delete_own on public.quiz_attempts for delete using (auth.uid() = user_id);

drop policy if exists user_badges_select_own on public.user_badges;
drop policy if exists user_badges_insert_own on public.user_badges;
drop policy if exists user_badges_delete_own on public.user_badges;
create policy user_badges_select_own on public.user_badges for select using (auth.uid() = user_id);
create policy user_badges_insert_own on public.user_badges for insert with check (auth.uid() = user_id);
create policy user_badges_delete_own on public.user_badges for delete using (auth.uid() = user_id);
