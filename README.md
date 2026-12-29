# Career Command Center 2027

> **Build Skills. Ship Projects. Get Hired.**  
> A personal career operating system for **Arayan Kumar Shaw (Aryan)** built with Next.js App Router, TypeScript, Tailwind CSS, Recharts, Lucide Icons, and Supabase PostgreSQL.

---

## Features (10 Modules + Settings)

1. **Overview (`/`)** — Greeting, day of year & days left in 2027, learning streak, KPI cards, transparent **Career Health Score** formula breakdown, Today's Focus checklist, and Recharts analytics.
2. **My Learning (`/learning`)** — 14 tracks, session logger, 28-day color-coded study calendar, spaced-revision queue, and resource library.
3. **Skill Matrix (`/skills`)** — Interactive 0–5 proficiency tracker grouped by Practical/Existing, Needs improvement, and To learn (never auto-upgraded from video completion).
4. **Job Applications (`/applications`)** — Kanban, Table, and Calendar views across 14 pipeline statuses, editable **Job Fit Score** breakdown, and manual follow-up queue.
5. **Job Discovery (`/discover`)** — Manual entry + authorized API adapter layer (no scraping), preset role/location filters, and one-click "Save to Applications".
6. **Interview Tracker (`/interviews`)** — Stage tracking, prep checklists, question logs, weak spots, and pass-rate analytics.
7. **Projects & Portfolio (`/projects`)** — Full CRUD + archive with auto-calculated milestone progress (seeded with Syntrix AI, Album Manager, Flutter Task Manager, and the 10-milestone **Integration Hub**).
8. **Career Roadmap (`/roadmap`)** — Editable 2027 timeline (Jan through Jul–Dec). Milestones are never auto-completed.
9. **Weekly & Monthly Reviews (`/reviews`)** — Auto-aggregated stats + reflection forms, exportable to **CSV** and printable **PDF**.
10. **Documents (`/documents`)** — Versioned resume/cover letter/JD tracker linked to job applications, designed for private Supabase Storage signed URLs.
11. **Settings (`/settings`)** — Profile, targets, dark/light theme toggle, JSON backup export, reset seed data, and backend connection status.

Global shortcuts: **`Cmd/Ctrl + K`** command palette & **Quick Add** modal (Task / Learning Session / Job Application).

---

## Local Mode vs. Supabase Mode

- **If Supabase env vars are NOT set**, the app automatically runs in a clearly flagged **Local Fallback Mode** backed by browser `localStorage` with identical data contracts and pre-seeded profile/projects/skills.
- **For live Supabase PostgreSQL, Auth, and Private Storage**, copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` to the client.

---

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Database Setup (Supabase)
1. Create a Supabase project.
2. Run [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql) in the SQL Editor (creates all 20 normalized tables, indexes, `updated_at` triggers, strict `auth.uid() = user_id` RLS policies, and the private `documents` storage bucket).
3. Replace `v_user_id` in [`supabase/seed.sql`](supabase/seed.sql) with your `auth.users.id` and run it to seed your profile, projects, milestones, and skills.

### Deploy to Vercel
1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` in Vercel Project Settings → Environment Variables.
4. Deploy.
