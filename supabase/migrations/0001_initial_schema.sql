-- ==============================================================================
-- Career Command Center 2027 — Initial PostgreSQL Schema & Strict RLS Policies
-- Target: Supabase PostgreSQL
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Helper: auto-update updated_at column
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  display_name text not null,
  email text,
  education text,
  cgpa numeric(4,2) check (cgpa is null or (cgpa >= 0 and cgpa <= 10)),
  current_role text,
  current_company text,
  prior_experience jsonb not null default '[]'::jsonb,
  primary_target text,
  secondary_target text,
  alternative_target text,
  backup_target text,
  long_term_targets text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  current_comp text,
  target_comp text,
  notice_period_days integer check (notice_period_days is null or notice_period_days >= 0),
  five_year_goal text,
  daily_study_goal_mins integer not null default 60 check (daily_study_goal_mins > 0),
  portfolio_url text,
  github_url text,
  linkedin_url text,
  stay_employed_while_transitioning boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. user_settings
create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  daily_study_goal_mins integer not null default 60 check (daily_study_goal_mins between 15 and 600),
  weekly_app_goal integer not null default 10 check (weekly_app_goal between 1 and 200),
  show_health_breakdown boolean not null default true,
  email_reminders_enabled boolean not null default false,
  target_year integer not null default 2027,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. learning_tracks
create table if not exists public.learning_tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  color text not null default '#3b82f6',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, slug)
);

-- 4. learning_sessions
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id uuid references public.learning_tracks(id) on delete set null,
  topic text not null,
  category text not null,
  session_date date not null default current_date,
  resource_title text,
  resource_url text,
  resource_platform text,
  planned_mins integer not null default 60 check (planned_mins >= 0),
  actual_mins integer not null default 0 check (actual_mins >= 0),
  notes text,
  concepts_understood text,
  practice_done text,
  confidence integer not null default 3 check (confidence between 1 and 5),
  status text not null default 'In progress' check (status in ('Not started', 'In progress', 'Completed', 'Needs revision')),
  next_revision_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. learning_resources
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id uuid references public.learning_tracks(id) on delete set null,
  title text not null,
  url text not null,
  platform text not null default 'Docs',
  resource_type text not null default 'Docs',
  is_completed boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. skills
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  tier text not null default 'Needs improvement' check (tier in ('Practical/Existing', 'Needs improvement', 'To learn')),
  proficiency numeric(3,1) not null default 0 check (proficiency between 0 and 5),
  target_level numeric(3,1) not null default 4 check (target_level between 0 and 5),
  status text not null default 'Learning' check (status in ('Not started', 'Learning', 'Practicing', 'Proficient', 'Needs revision')),
  last_practiced_date date,
  next_revision_date date,
  evidence_notes text,
  linked_resource_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, name)
);

-- 7. skill_progress
create table if not exists public.skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  recorded_date date not null default current_date,
  previous_level numeric(3,1) not null check (previous_level between 0 and 5),
  new_level numeric(3,1) not null check (new_level between 0 and 5),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. learning_revisions
create table if not exists public.learning_revisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.learning_sessions(id) on delete cascade,
  skill_id uuid references public.skills(id) on delete set null,
  topic text not null,
  due_date date not null,
  interval_days integer not null default 3 check (interval_days > 0),
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  tagline text,
  description text,
  problem_statement text,
  tech_stack text[] not null default '{}',
  github_url text,
  live_url text,
  start_date date,
  target_date date,
  status text not null default 'Planned' check (status in ('Planned', 'In progress', 'Shipped', 'Maintenance', 'Archived')),
  is_primary boolean not null default false,
  learning_outcomes text,
  architecture_notes text,
  screenshots text[] not null default '{}',
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. project_milestones
create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. job_discoveries
create table if not exists public.job_discoveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  location text not null,
  work_model text not null default 'Remote' check (work_model in ('Remote', 'Hybrid', 'Onsite')),
  salary_range text,
  url text,
  source text not null default 'Manual',
  posted_date date,
  last_verified_date date default current_date,
  description text,
  required_skills text[] not null default '{}',
  fit_score integer not null default 70 check (fit_score between 0 and 100),
  saved_to_applications boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. job_applications
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  discovery_id uuid references public.job_discoveries(id) on delete set null,
  company text not null,
  role text not null,
  job_description text,
  url text,
  location text not null default 'Remote India',
  work_model text not null default 'Remote' check (work_model in ('Remote', 'Hybrid', 'Onsite')),
  salary text,
  experience_req text,
  required_skills text[] not null default '{}',
  status text not null default 'Saved' check (status in (
    'Saved', 'To research', 'Shortlisted', 'Preparing', 'Applied',
    'Recruiter contacted', 'Assessment', 'Interview scheduled',
    'Interview completed', 'On hold', 'Rejected', 'Offer received',
    'Accepted', 'Withdrawn'
  )),
  discovered_date date default current_date,
  applied_date date,
  deadline_date date,
  resume_version text,
  cover_letter_url text,
  referral_info text,
  recruiter_info text,
  stage text,
  next_followup_date date,
  notes text,
  rejection_reason text,
  outcome text,
  fit_breakdown jsonb not null default '{"skills":70,"experience":75,"roleRelevance":80,"location":90,"salary":75,"growth":85}'::jsonb,
  fit_score integer not null default 79 check (fit_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. application_followups
create table if not exists public.application_followups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references public.job_applications(id) on delete cascade,
  due_date date not null,
  note text not null,
  done boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. interviews
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete set null,
  company text not null,
  role text not null,
  interview_date timestamptz not null,
  stage text not null default 'Screening' check (stage in ('Screening', 'Technical', 'Coding', 'Assignment', 'Managerial', 'HR', 'Final')),
  interviewer text,
  format text not null default 'Video',
  weak_spots text[] not null default '{}',
  topics_to_revise text[] not null default '{}',
  feedback text,
  result text not null default 'Pending' check (result in ('Pending', 'Passed', 'Failed', 'On hold')),
  next_round text,
  prep_checklist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. interview_questions
create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  interview_id uuid not null references public.interviews(id) on delete cascade,
  question text not null,
  topic text not null default 'General',
  answer_notes text,
  confidence integer not null default 3 check (confidence between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 16. tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Urgent')),
  status text not null default 'Todo' check (status in ('Todo', 'In progress', 'Done')),
  due_date date,
  estimated_mins integer check (estimated_mins is null or estimated_mins >= 0),
  actual_mins integer check (actual_mins is null or actual_mins >= 0),
  is_recurring boolean not null default false,
  recurrence_rule text,
  category text not null default 'General' check (category in ('Learning', 'Project', 'Application', 'Interview', 'Follow-up', 'General')),
  skill_id uuid references public.skills(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  application_id uuid references public.job_applications(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 17. weekly_reviews
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  stats_snapshot jsonb not null default '{}'::jsonb,
  wins text,
  challenges text,
  lessons_learned text,
  next_week_focus text,
  energy_level integer not null default 4 check (energy_level between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

-- 18. monthly_reviews
create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month_key text not null,
  stats_snapshot jsonb not null default '{}'::jsonb,
  summary text,
  biggest_progress text,
  bottlenecks text,
  next_month_goals text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, month_key)
);

-- 19. documents
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  doc_type text not null default 'Resume' check (doc_type in ('Resume', 'Cover Letter', 'Certificate', 'Portfolio', 'Notes', 'Job Description', 'Other')),
  version text not null default 'v1.0',
  storage_path text not null,
  file_size_bytes bigint not null default 0,
  mime_type text not null default 'application/pdf',
  application_id uuid references public.job_applications(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 20. roadmap_phases (editable 2027 timeline)
create table if not exists public.roadmap_phases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_label text not null,
  title text not null,
  focus_summary text not null,
  milestones jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- Indexes
-- ==============================================================================
create index if not exists idx_learning_sessions_user_date on public.learning_sessions(user_id, session_date desc);
create index if not exists idx_skills_user_tier on public.skills(user_id, tier);
create index if not exists idx_job_applications_user_status on public.job_applications(user_id, status);
create index if not exists idx_job_applications_user_followup on public.job_applications(user_id, next_followup_date);
create index if not exists idx_interviews_user_date on public.interviews(user_id, interview_date desc);
create index if not exists idx_tasks_user_due on public.tasks(user_id, due_date);
create index if not exists idx_project_milestones_project on public.project_milestones(project_id, sort_order);
create index if not exists idx_documents_user_app on public.documents(user_id, application_id);

-- ==============================================================================
-- updated_at triggers
-- ==============================================================================
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_settings', 'learning_tracks', 'learning_sessions',
    'learning_resources', 'skills', 'skill_progress', 'learning_revisions',
    'projects', 'project_milestones', 'job_discoveries', 'job_applications',
    'application_followups', 'interviews', 'interview_questions', 'tasks',
    'weekly_reviews', 'monthly_reviews', 'documents', 'roadmap_phases'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', t, t);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', t, t);
  end loop;
end;
$$;

-- ==============================================================================
-- Strict Row Level Security (auth.uid() = user_id)
-- ==============================================================================
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_settings', 'learning_tracks', 'learning_sessions',
    'learning_resources', 'skills', 'skill_progress', 'learning_revisions',
    'projects', 'project_milestones', 'job_discoveries', 'job_applications',
    'application_followups', 'interviews', 'interview_questions', 'tasks',
    'weekly_reviews', 'monthly_reviews', 'documents', 'roadmap_phases'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists %I_select_own on public.%I;', t, t);
    execute format('drop policy if exists %I_insert_own on public.%I;', t, t);
    execute format('drop policy if exists %I_update_own on public.%I;', t, t);
    execute format('drop policy if exists %I_delete_own on public.%I;', t, t);
    execute format('create policy %I_select_own on public.%I for select using (auth.uid() = user_id);', t, t);
    execute format('create policy %I_insert_own on public.%I for insert with check (auth.uid() = user_id);', t, t);
    execute format('create policy %I_update_own on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);', t, t);
    execute format('create policy %I_delete_own on public.%I for delete using (auth.uid() = user_id);', t, t);
  end loop;
end;
$$;

-- ==============================================================================
-- Private Storage Bucket: documents
-- ==============================================================================
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do update set public = false;

drop policy if exists "Users read own documents" on storage.objects;
create policy "Users read own documents"
on storage.objects for select
using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users upload own documents" on storage.objects;
create policy "Users upload own documents"
on storage.objects for insert
with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users delete own documents" on storage.objects;
create policy "Users delete own documents"
on storage.objects for delete
using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
