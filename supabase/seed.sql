-- ==============================================================================
-- Career Command Center 2027 — Seed Script (Supabase SQL Editor)
-- Replace :USER_ID with your auth.users UUID before running.
-- Example: select id from auth.users limit 1;
-- ==============================================================================

do $$
declare
  v_user_id uuid := '00000000-0000-0000-0000-000000000000'; -- <-- REPLACE WITH YOUR auth.users.id
  v_proj_hub uuid;
begin
  if v_user_id = '00000000-0000-0000-0000-000000000000' then
    raise notice 'Replace v_user_id with your real auth.users UUID before running seed.sql';
    return;
  end if;

  insert into public.profiles (
    user_id, full_name, display_name, education, cgpa, current_role, current_company,
    prior_experience, primary_target, secondary_target, alternative_target, backup_target,
    long_term_targets, preferred_locations, current_comp, target_comp, notice_period_days,
    five_year_goal, daily_study_goal_mins, portfolio_url, github_url, linkedin_url,
    stay_employed_while_transitioning
  ) values (
    v_user_id,
    'Arayan Kumar Shaw',
    'Aryan',
    'B.Tech CSE, UEM Jaipur (2022–2026)',
    7.50,
    'Web Developer (Full-time, Remote)',
    'UC Brand Labs',
    '[
      {"company":"Pure Cosmeceuticals Pvt. Ltd.","role":"Web Developer"},
      {"company":"Celebal Technologies / CSI","role":"App Dev Intern"},
      {"company":"Tamizhan Skills","role":"Android/Flutter Intern"},
      {"company":"Freelance","role":"Web & E-commerce Developer"}
    ]'::jsonb,
    'Implementation / Integration Engineer',
    'AI Application Engineer',
    'Shopify / E-commerce Integration Developer',
    'Application Support Engineer L2 / Production Support Engineer',
    array['Forward Deployed Engineer','Solutions Engineer','Technical Lead','AI AppSec'],
    array['Hyderabad','Remote India'],
    '₹24k/mo in-hand',
    '₹6–8 LPA',
    15,
    '₹1L+/mo',
    60,
    'https://portfolio-two-eosin-49.vercel.app/',
    'https://github.com/Arayan713321',
    'https://www.linkedin.com/in/arayan-kumar-shaw-4619551a0/',
    true
  ) on conflict (user_id) do nothing;

  insert into public.user_settings (user_id, theme, daily_study_goal_mins, weekly_app_goal)
  values (v_user_id, 'dark', 60, 10)
  on conflict (user_id) do nothing;

  insert into public.projects (user_id, name, tagline, description, tech_stack, live_url, status, is_primary)
  values
    (v_user_id, 'Syntrix AI', 'RAG career assistant', 'Retrieval-Augmented Generation career assistant powered by vector search and contextual Q&A.', array['Next.js','Python','RAG','ChromaDB'], 'https://syntrix-ai-nu.vercel.app/', 'Shipped', false),
    (v_user_id, 'Album Manager', 'Media organization web app', 'Full-featured album management and organization application deployed on Vercel.', array['React','Next.js','TypeScript'], 'https://album-manager-nu.vercel.app/', 'Shipped', false),
    (v_user_id, 'Flutter Task Manager', 'Cross-platform task tracker', 'Mobile task management application built with Flutter and clean state management.', array['Flutter','Dart'], null, 'Shipped', false)
  on conflict do nothing;

  insert into public.projects (user_id, name, tagline, description, problem_statement, tech_stack, status, is_primary)
  values (
    v_user_id,
    'Integration Hub',
    'Shopify-to-CRM integration pipeline',
    'Production-grade webhook ingestion, HMAC verification, idempotent deduplication, retries, logging, and PostgreSQL persistence.',
    'E-commerce merchants lose orders and customer updates when webhook deliveries fail or arrive out of order.',
    array['Python','FastAPI','PostgreSQL','Shopify Webhooks','Docker','Pytest'],
    'Planned',
    true
  ) returning id into v_proj_hub;

  insert into public.project_milestones (user_id, project_id, title, sort_order, completed) values
    (v_user_id, v_proj_hub, 'Create API', 1, false),
    (v_user_id, v_proj_hub, 'Configure PostgreSQL', 2, false),
    (v_user_id, v_proj_hub, 'Receive webhooks', 3, false),
    (v_user_id, v_proj_hub, 'Verify signatures', 4, false),
    (v_user_id, v_proj_hub, 'Handle duplicates', 5, false),
    (v_user_id, v_proj_hub, 'Retries', 6, false),
    (v_user_id, v_proj_hub, 'Logging', 7, false),
    (v_user_id, v_proj_hub, 'Tests', 8, false),
    (v_user_id, v_proj_hub, 'Deploy', 9, false),
    (v_user_id, v_proj_hub, 'Document architecture', 10, false);

  insert into public.skills (user_id, name, category, tier, proficiency, target_level, status) values
    (v_user_id, 'HTML/CSS/JS', 'Frontend', 'Practical/Existing', 4.0, 4.5, 'Proficient'),
    (v_user_id, 'Shopify/WordPress', 'E-commerce', 'Practical/Existing', 4.0, 4.5, 'Proficient'),
    (v_user_id, 'RAG/ChromaDB', 'AI Engineering', 'Practical/Existing', 2.5, 4.0, 'Practicing'),
    (v_user_id, 'Python', 'Backend', 'Practical/Existing', 2.5, 4.0, 'Learning'),
    (v_user_id, 'Git/GitHub', 'Tooling', 'Practical/Existing', 3.0, 4.0, 'Practicing'),
    (v_user_id, 'SQL', 'Databases', 'Needs improvement', 1.5, 4.0, 'Learning'),
    (v_user_id, 'REST APIs', 'Backend', 'Needs improvement', 2.0, 4.5, 'Learning'),
    (v_user_id, 'Webhooks', 'Integrations', 'Needs improvement', 1.5, 4.5, 'Learning'),
    (v_user_id, 'FastAPI', 'Backend', 'Needs improvement', 1.0, 4.0, 'Not started'),
    (v_user_id, 'PostgreSQL', 'Databases', 'Needs improvement', 1.0, 4.0, 'Not started'),
    (v_user_id, 'Auth/JWT', 'Security', 'Needs improvement', 1.0, 3.5, 'Not started'),
    (v_user_id, 'Testing', 'Quality', 'Needs improvement', 1.0, 3.5, 'Not started'),
    (v_user_id, 'Debugging without AI', 'Engineering', 'Needs improvement', 1.5, 4.0, 'Learning'),
    (v_user_id, 'DSA', 'CS Fundamentals', 'Needs improvement', 1.5, 3.0, 'Learning'),
    (v_user_id, 'Docker', 'DevOps', 'To learn', 0.5, 3.0, 'Not started'),
    (v_user_id, 'Linux', 'Systems', 'To learn', 0.5, 3.0, 'Not started'),
    (v_user_id, 'Cloud fundamentals', 'Cloud', 'To learn', 0.5, 3.0, 'Not started')
  on conflict (user_id, name) do nothing;
end;
$$;
