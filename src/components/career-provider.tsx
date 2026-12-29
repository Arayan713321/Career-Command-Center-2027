"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { createInitialSeedState } from "@/lib/seed-data";
import { isSupabaseConfigured, createSupabaseBrowserClient } from "@/lib/supabase/client";
import { computeFitScore } from "@/lib/analytics";
import { generateId } from "@/lib/utils";
import { BADGE_DEFS, evaluateNewlyEarnedBadges } from "@/lib/progression";
import type {
  ApplicationFollowup,
  CareerStoreState,
  DocumentItem,
  Interview,
  InterviewQuestion,
  JobApplication,
  JobDiscovery,
  LearningResource,
  LearningRevision,
  LearningSession,
  MonthlyReview,
  Profile,
  Project,
  ProjectMilestone,
  QuizAttempt,
  RoadmapPhase,
  Skill,
  TaskItem,
  UserBadge,
  UserSettings,
  WeeklyReview,
} from "@/lib/types";

const STORAGE_KEY = "ccc_2027_store_v1";

export type DataMode = "local" | "supabase";

interface CareerContextValue {
  state: CareerStoreState;
  hydrated: boolean;
  mode: DataMode;
  supabaseReady: boolean;
  userEmail: string | null;
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
  quickAddOpen: boolean;
  setQuickAddOpen: (v: boolean) => void;
  quickAddTab: "task" | "session" | "application";
  setQuickAddTab: (t: "task" | "session" | "application") => void;
  // Theme & auth
  toggleTheme: () => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  signOut: () => Promise<void>;
  resetDemoData: () => void;
  exportFullJson: () => void;
  // Learning
  addSession: (s: Omit<LearningSession, "id" | "user_id">) => void;
  updateSession: (id: string, patch: Partial<LearningSession>) => void;
  deleteSession: (id: string) => void;
  addResource: (r: Omit<LearningResource, "id" | "user_id">) => void;
  toggleResource: (id: string) => void;
  deleteResource: (id: string) => void;
  toggleRevision: (id: string) => void;
  // Skills
  addSkill: (s: Omit<Skill, "id" | "user_id">) => void;
  updateSkill: (id: string, patch: Partial<Skill>, note?: string) => void;
  deleteSkill: (id: string) => void;
  // Projects & milestones
  addProject: (p: Omit<Project, "id" | "user_id">) => string;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addMilestone: (m: Omit<ProjectMilestone, "id" | "user_id" | "completed_at">) => void;
  toggleMilestone: (id: string) => void;
  deleteMilestone: (id: string) => void;
  // Job discovery
  addDiscovery: (d: Omit<JobDiscovery, "id" | "user_id">) => void;
  deleteDiscovery: (id: string) => void;
  saveDiscoveryToApplication: (id: string) => void;
  // Job applications & follow-ups
  addApplication: (a: Omit<JobApplication, "id" | "user_id" | "fit_score">) => string;
  updateApplication: (id: string, patch: Partial<JobApplication>) => void;
  deleteApplication: (id: string) => void;
  addFollowup: (f: Omit<ApplicationFollowup, "id" | "user_id">) => void;
  toggleFollowup: (id: string) => void;
  deleteFollowup: (id: string) => void;
  // Interviews & questions
  addInterview: (i: Omit<Interview, "id" | "user_id">) => void;
  updateInterview: (id: string, patch: Partial<Interview>) => void;
  deleteInterview: (id: string) => void;
  addQuestion: (q: Omit<InterviewQuestion, "id" | "user_id">) => void;
  deleteQuestion: (id: string) => void;
  // Tasks
  addTask: (t: Omit<TaskItem, "id" | "user_id">) => void;
  updateTask: (id: string, patch: Partial<TaskItem>) => void;
  toggleTaskDone: (id: string) => void;
  deleteTask: (id: string) => void;
  // Roadmap
  toggleRoadmapMilestone: (phaseId: string, milestoneId: string) => void;
  addRoadmapMilestone: (phaseId: string, title: string, category: string) => void;
  updateRoadmapPhase: (phaseId: string, patch: Partial<RoadmapPhase>) => void;
  // Reviews
  saveWeeklyReview: (r: Omit<WeeklyReview, "id" | "user_id">) => void;
  saveMonthlyReview: (r: Omit<MonthlyReview, "id" | "user_id">) => void;
  // Documents
  addDocument: (d: Omit<DocumentItem, "id" | "user_id" | "created_at">) => void;
  deleteDocument: (id: string) => void;
  // Progression (Quizzes & Badges)
  recordQuizAttempt: (attempt: Omit<QuizAttempt, "id" | "user_id" | "attempted_at">) => string[];
}

const CareerContext = createContext<CareerContextValue | null>(null);

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CareerStoreState>(() => createInitialSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [supabaseReady] = useState(() => isSupabaseConfigured());
  const [mode, setMode] = useState<DataMode>("local");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<"task" | "session" | "application">("task");

  // Hydrate from localStorage & check Supabase session
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CareerStoreState;
          if (parsed && parsed.profile && Array.isArray(parsed.skills)) {
            setState({
              ...parsed,
              quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
              earnedBadges: Array.isArray(parsed.earnedBadges) ? parsed.earnedBadges : [],
            });
          }
        }
      } catch {
        // Fallback to seed state if corrupted
      }
      setHydrated(true);
    });

    if (supabaseReady) {
      const sb = createSupabaseBrowserClient();
      sb?.auth.getUser().then(({ data }) => {
        if (active && data.user) {
          setUserEmail(data.user.email ?? null);
          setMode("supabase");
        }
      });
    }

    return () => {
      active = false;
    };
  }, [supabaseReady]);

  // Persist to localStorage whenever state changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      // Strip transient local_blob_url if oversized (>500kb)
      const safeDocs = state.documents.map((d) =>
        d.local_blob_url && d.local_blob_url.length > 500_000
          ? { ...d, local_blob_url: undefined }
          : d
      );
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, documents: safeDocs })
      );
    } catch {
      // Storage quota exceeded — ignore gracefully
    }
  }, [state, hydrated]);

  // Apply theme class
  useEffect(() => {
    const html = document.documentElement;
    if (state.settings.theme === "light") {
      html.classList.add("light");
    } else {
      html.classList.remove("light");
    }
  }, [state.settings.theme]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const uid = state.profile.user_id;

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === "light" ? "dark" : "light",
      },
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    toast.success("Profile updated");
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    toast.success("Settings saved");
  }, []);

  const signOut = useCallback(async () => {
    if (supabaseReady) {
      const sb = createSupabaseBrowserClient();
      await sb?.auth.signOut();
      setUserEmail(null);
      setMode("local");
    }
    toast.success("Signed out");
  }, [supabaseReady]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    toast.success("Workspace reset to initial seed data");
  }, []);

  const exportFullJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `career-command-center-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON backup downloaded");
  }, [state]);

  // --- Learning ---
  const addSession = useCallback(
    (s: Omit<LearningSession, "id" | "user_id">) => {
      const newSession: LearningSession = { ...s, id: generateId(), user_id: uid };
      setState((prev) => {
        const nextRevisions: LearningRevision[] = s.next_revision_date
          ? [
              {
                id: generateId(),
                user_id: uid,
                session_id: newSession.id,
                skill_id: null,
                topic: s.topic,
                due_date: s.next_revision_date,
                interval_days: 5,
                completed: false,
              },
              ...prev.revisions,
            ]
          : prev.revisions;
        return {
          ...prev,
          sessions: [newSession, ...prev.sessions],
          revisions: nextRevisions,
        };
      });
      toast.success("Learning session logged");
    },
    [uid]
  );

  const updateSession = useCallback((id: string, patch: Partial<LearningSession>) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
      revisions: prev.revisions.filter((r) => r.session_id !== id),
    }));
    toast.success("Session deleted");
  }, []);

  const addResource = useCallback(
    (r: Omit<LearningResource, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        resources: [{ ...r, id: generateId(), user_id: uid }, ...prev.resources],
      }));
      toast.success("Resource added");
    },
    [uid]
  );

  const toggleResource = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === id ? { ...r, is_completed: !r.is_completed } : r
      ),
    }));
  }, []);

  const deleteResource = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  }, []);

  const toggleRevision = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  }, []);

  // --- Skills ---
  const addSkill = useCallback(
    (s: Omit<Skill, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        skills: [...prev.skills, { ...s, id: generateId(), user_id: uid }],
      }));
      toast.success("Skill added");
    },
    [uid]
  );

  const updateSkill = useCallback(
    (id: string, patch: Partial<Skill>, note?: string) => {
      setState((prev) => {
        const existing = prev.skills.find((sk) => sk.id === id);
        if (!existing) return prev;
        const levelChanged =
          patch.proficiency !== undefined && patch.proficiency !== existing.proficiency;
        const nextProgress = levelChanged
          ? [
              {
                id: generateId(),
                user_id: uid,
                skill_id: id,
                recorded_date: new Date().toISOString().slice(0, 10),
                previous_level: existing.proficiency,
                new_level: patch.proficiency!,
                note: note || "Manual skill matrix update",
              },
              ...prev.skillProgress,
            ]
          : prev.skillProgress;
        return {
          ...prev,
          skills: prev.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
          skillProgress: nextProgress,
        };
      });
      toast.success("Skill updated");
    },
    [uid]
  );

  const deleteSkill = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
    toast.success("Skill removed");
  }, []);

  // --- Projects ---
  const addProject = useCallback(
    (p: Omit<Project, "id" | "user_id">) => {
      const id = generateId();
      setState((prev) => ({
        ...prev,
        projects: [{ ...p, id, user_id: uid }, ...prev.projects],
      }));
      toast.success("Project created");
      return id;
    },
    [uid]
  );

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      milestones: prev.milestones.filter((m) => m.project_id !== id),
    }));
    toast.success("Project deleted");
  }, []);

  const addMilestone = useCallback(
    (m: Omit<ProjectMilestone, "id" | "user_id" | "completed_at">) => {
      setState((prev) => ({
        ...prev,
        milestones: [
          ...prev.milestones,
          { ...m, id: generateId(), user_id: uid, completed_at: null },
        ],
      }));
      toast.success("Milestone added");
    },
    [uid]
  );

  const toggleMilestone = useCallback((id: string) => {
    const nextMilestones = state.milestones.map((m) =>
      m.id === id
        ? {
            ...m,
            completed: !m.completed,
            completed_at: !m.completed ? new Date().toISOString() : null,
          }
        : m
    );
    const nextState = { ...state, milestones: nextMilestones };
    const newSlugs = evaluateNewlyEarnedBadges(nextState);
    const newBadges: UserBadge[] = newSlugs.map((slug) => ({
      id: generateId(),
      user_id: uid,
      badge_slug: slug,
      earned_at: new Date().toISOString(),
      evidence: "Earned via Integration Hub milestones",
    }));

    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === id
          ? {
              ...m,
              completed: !m.completed,
              completed_at: !m.completed ? new Date().toISOString() : null,
            }
          : m
      ),
      earnedBadges: newBadges.length
        ? [...(prev.earnedBadges ?? []), ...newBadges]
        : prev.earnedBadges ?? [],
    }));

    newSlugs.forEach((slug) => {
      const def = BADGE_DEFS.find((b) => b.slug === slug);
      toast.success(`Badge unlocked: ${def?.title ?? slug}`);
    });

    if (newSlugs.length && supabaseReady && mode === "supabase") {
      const sb = createSupabaseBrowserClient();
      sb?.auth.getUser().then(({ data }) => {
        if (!data.user) return;
        sb.from("user_badges")
          .upsert(
            newSlugs.map((slug) => ({
              user_id: data.user!.id,
              badge_slug: slug,
              evidence: "Earned via Integration Hub milestones",
            })),
            { onConflict: "user_id,badge_slug" }
          )
          .then(() => {});
      });
    }
  }, [state, uid, supabaseReady, mode]);

  const deleteMilestone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id),
    }));
  }, []);

  // --- Discovery ---
  const addDiscovery = useCallback(
    (d: Omit<JobDiscovery, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        discoveries: [{ ...d, id: generateId(), user_id: uid }, ...prev.discoveries],
      }));
      toast.success("Job added to discovery queue");
    },
    [uid]
  );

  const deleteDiscovery = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      discoveries: prev.discoveries.filter((d) => d.id !== id),
    }));
  }, []);

  const saveDiscoveryToApplication = useCallback(
    (id: string) => {
      setState((prev) => {
        const disc = prev.discoveries.find((d) => d.id === id);
        if (!disc) return prev;
        if (disc.saved_to_applications) return prev;
        const fitBreakdown = {
          skills: disc.fit_score,
          experience: 75,
          roleRelevance: disc.fit_score,
          location: disc.location.toLowerCase().includes("hyderabad") || disc.work_model === "Remote" ? 95 : 65,
          salary: 80,
          growth: 85,
        };
        const app: JobApplication = {
          id: generateId(),
          user_id: uid,
          discovery_id: disc.id,
          company: disc.company,
          role: disc.role,
          job_description: disc.description,
          url: disc.url,
          location: disc.location,
          work_model: disc.work_model,
          salary: disc.salary_range,
          experience_req: "0–2 yrs",
          required_skills: disc.required_skills,
          status: "Saved",
          discovered_date: new Date().toISOString().slice(0, 10),
          applied_date: null,
          deadline_date: null,
          resume_version: "",
          cover_letter_url: "",
          referral_info: "",
          recruiter_info: "",
          stage: "Saved",
          next_followup_date: null,
          notes: `Imported from Discovery (${disc.source})`,
          rejection_reason: "",
          outcome: "",
          fit_breakdown: fitBreakdown,
          fit_score: computeFitScore(fitBreakdown),
        };
        return {
          ...prev,
          discoveries: prev.discoveries.map((d) =>
            d.id === id ? { ...d, saved_to_applications: true } : d
          ),
          applications: [app, ...prev.applications],
        };
      });
      toast.success("Saved to Job Applications");
    },
    [uid]
  );

  // --- Applications ---
  const addApplication = useCallback(
    (a: Omit<JobApplication, "id" | "user_id" | "fit_score">) => {
      const id = generateId();
      const fit_score = computeFitScore(a.fit_breakdown);
      setState((prev) => ({
        ...prev,
        applications: [{ ...a, id, user_id: uid, fit_score }, ...prev.applications],
      }));
      toast.success("Application saved");
      return id;
    },
    [uid]
  );

  const updateApplication = useCallback((id: string, patch: Partial<JobApplication>) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => {
        if (a.id !== id) return a;
        const nextBreakdown = patch.fit_breakdown ?? a.fit_breakdown;
        return {
          ...a,
          ...patch,
          fit_breakdown: nextBreakdown,
          fit_score: computeFitScore(nextBreakdown),
        };
      }),
    }));
  }, []);

  const deleteApplication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
      followups: prev.followups.filter((f) => f.application_id !== id),
    }));
    toast.success("Application deleted");
  }, []);

  const addFollowup = useCallback(
    (f: Omit<ApplicationFollowup, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        followups: [{ ...f, id: generateId(), user_id: uid }, ...prev.followups],
      }));
      toast.success("Follow-up scheduled");
    },
    [uid]
  );

  const toggleFollowup = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      followups: prev.followups.map((f) => (f.id === id ? { ...f, done: !f.done } : f)),
    }));
  }, []);

  const deleteFollowup = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      followups: prev.followups.filter((f) => f.id !== id),
    }));
  }, []);

  // --- Interviews ---
  const addInterview = useCallback(
    (i: Omit<Interview, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        interviews: [{ ...i, id: generateId(), user_id: uid }, ...prev.interviews],
      }));
      toast.success("Interview logged");
    },
    [uid]
  );

  const updateInterview = useCallback((id: string, patch: Partial<Interview>) => {
    setState((prev) => ({
      ...prev,
      interviews: prev.interviews.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  }, []);

  const deleteInterview = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      interviews: prev.interviews.filter((i) => i.id !== id),
      questions: prev.questions.filter((q) => q.interview_id !== id),
    }));
    toast.success("Interview deleted");
  }, []);

  const addQuestion = useCallback(
    (q: Omit<InterviewQuestion, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        questions: [...prev.questions, { ...q, id: generateId(), user_id: uid }],
      }));
      toast.success("Question logged");
    },
    [uid]
  );

  const deleteQuestion = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
  }, []);

  // --- Tasks ---
  const addTask = useCallback(
    (t: Omit<TaskItem, "id" | "user_id">) => {
      setState((prev) => ({
        ...prev,
        tasks: [{ ...t, id: generateId(), user_id: uid }, ...prev.tasks],
      }));
      toast.success("Task added");
    },
    [uid]
  );

  const updateTask = useCallback((id: string, patch: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: t.status === "Done" ? "Todo" : "Done" } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  // --- Roadmap ---
  const toggleRoadmapMilestone = useCallback((phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      ),
    }));
  }, []);

  const addRoadmapMilestone = useCallback((phaseId: string, title: string, category: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: [
                ...p.milestones,
                { id: generateId(), title, category, completed: false },
              ],
            }
          : p
      ),
    }));
    toast.success("Roadmap milestone added");
  }, []);

  const updateRoadmapPhase = useCallback((phaseId: string, patch: Partial<RoadmapPhase>) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((p) => (p.id === phaseId ? { ...p, ...patch } : p)),
    }));
  }, []);

  // --- Reviews ---
  const saveWeeklyReview = useCallback(
    (r: Omit<WeeklyReview, "id" | "user_id">) => {
      setState((prev) => {
        const exists = prev.weeklyReviews.find((w) => w.week_start === r.week_start);
        return {
          ...prev,
          weeklyReviews: exists
            ? prev.weeklyReviews.map((w) =>
                w.week_start === r.week_start ? { ...w, ...r } : w
              )
            : [{ ...r, id: generateId(), user_id: uid }, ...prev.weeklyReviews],
        };
      });
      toast.success("Weekly review saved");
    },
    [uid]
  );

  const saveMonthlyReview = useCallback(
    (r: Omit<MonthlyReview, "id" | "user_id">) => {
      setState((prev) => {
        const exists = prev.monthlyReviews.find((m) => m.month_key === r.month_key);
        return {
          ...prev,
          monthlyReviews: exists
            ? prev.monthlyReviews.map((m) =>
                m.month_key === r.month_key ? { ...m, ...r } : m
              )
            : [{ ...r, id: generateId(), user_id: uid }, ...prev.monthlyReviews],
        };
      });
      toast.success("Monthly review saved");
    },
    [uid]
  );

  // --- Documents ---
  const addDocument = useCallback(
    (d: Omit<DocumentItem, "id" | "user_id" | "created_at">) => {
      setState((prev) => ({
        ...prev,
        documents: [
          {
            ...d,
            id: generateId(),
            user_id: uid,
            created_at: new Date().toISOString(),
          },
          ...prev.documents,
        ],
      }));
      toast.success("Document saved");
    },
    [uid]
  );

  const deleteDocument = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== id),
    }));
    toast.success("Document deleted");
  }, []);

  // --- Progression (Quizzes & Badges) ---
  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttempt, "id" | "user_id" | "attempted_at">): string[] => {
      const entry: QuizAttempt = {
        ...attempt,
        id: generateId(),
        user_id: uid,
        attempted_at: new Date().toISOString(),
      };

      // Compute newly earned badges synchronously so caller gets exact list immediately
      const previewState: CareerStoreState = {
        ...state,
        quizAttempts: [entry, ...(state.quizAttempts ?? [])],
        earnedBadges: state.earnedBadges ?? [],
      };
      const newSlugs = evaluateNewlyEarnedBadges(previewState);
      const newBadges: UserBadge[] = newSlugs.map((slug) => ({
        id: generateId(),
        user_id: uid,
        badge_slug: slug,
        earned_at: new Date().toISOString(),
        evidence: `Passed ${attempt.track_slug} quiz (${attempt.score_pct}%)`,
      }));

      setState((prev) => ({
        ...prev,
        quizAttempts: [entry, ...(prev.quizAttempts ?? [])],
        earnedBadges: newBadges.length
          ? [...(prev.earnedBadges ?? []), ...newBadges]
          : prev.earnedBadges ?? [],
      }));

      if (supabaseReady && mode === "supabase") {
        const sb = createSupabaseBrowserClient();
        sb?.auth.getUser().then(({ data }) => {
          if (!data.user) return;
          const authUid = data.user.id;
          sb.from("quiz_attempts")
            .insert({
              user_id: authUid,
              track_slug: entry.track_slug,
              score_pct: entry.score_pct,
              passed: entry.passed,
              weak_topics: entry.weak_topics,
              answers_json: entry.answers_json,
            })
            .then(() => {});
          if (newSlugs.length) {
            sb.from("user_badges")
              .upsert(
                newSlugs.map((slug) => ({
                  user_id: authUid,
                  badge_slug: slug,
                  evidence: `Passed ${attempt.track_slug} quiz (${attempt.score_pct}%)`,
                })),
                { onConflict: "user_id,badge_slug" }
              )
              .then(() => {});
          }
        });
      }

      if (attempt.passed) {
        toast.success(`Quiz passed (${attempt.score_pct}%)!`);
      } else {
        toast.info(`Score ${attempt.score_pct}% — review weak topics and retry.`);
      }
      newSlugs.forEach((slug) => {
        const def = BADGE_DEFS.find((b) => b.slug === slug);
        toast.success(`Badge unlocked: ${def?.title ?? slug}`);
      });

      return newSlugs;
    },
    [state, uid, supabaseReady, mode]
  );

  return (
    <CareerContext.Provider
      value={{
        state,
        hydrated,
        mode,
        supabaseReady,
        userEmail,
        commandOpen,
        setCommandOpen,
        quickAddOpen,
        setQuickAddOpen,
        quickAddTab,
        setQuickAddTab,
        toggleTheme,
        updateProfile,
        updateSettings,
        signOut,
        resetDemoData,
        exportFullJson,
        addSession,
        updateSession,
        deleteSession,
        addResource,
        toggleResource,
        deleteResource,
        toggleRevision,
        addSkill,
        updateSkill,
        deleteSkill,
        addProject,
        updateProject,
        deleteProject,
        addMilestone,
        toggleMilestone,
        deleteMilestone,
        addDiscovery,
        deleteDiscovery,
        saveDiscoveryToApplication,
        addApplication,
        updateApplication,
        deleteApplication,
        addFollowup,
        toggleFollowup,
        deleteFollowup,
        addInterview,
        updateInterview,
        deleteInterview,
        addQuestion,
        deleteQuestion,
        addTask,
        updateTask,
        toggleTaskDone,
        deleteTask,
        toggleRoadmapMilestone,
        addRoadmapMilestone,
        updateRoadmapPhase,
        saveWeeklyReview,
        saveMonthlyReview,
        addDocument,
        deleteDocument,
        recordQuizAttempt,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error("useCareer must be used inside CareerProvider");
  return ctx;
}
