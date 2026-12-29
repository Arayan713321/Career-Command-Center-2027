import type { CareerStoreState, FitBreakdown } from "@/lib/types";
import { formatDateInput } from "@/lib/utils";

export interface CareerHealthBreakdown {
  total: number;
  components: {
    label: string;
    score: number;
    max: number;
    weight: string;
    detail: string;
  }[];
}

export function computeFitScore(b: FitBreakdown): number {
  const weighted =
    b.skills * 0.25 +
    b.experience * 0.15 +
    b.roleRelevance * 0.25 +
    b.location * 0.15 +
    b.salary * 0.1 +
    b.growth * 0.1;
  return Math.round(Math.max(0, Math.min(100, weighted)));
}

/**
 * Positive consistency streak: counts consecutive days ending today (or yesterday)
 * with at least 1 logged learning session. No punishment framing.
 */
export function computeStudyStreak(sessions: CareerStoreState["sessions"]): number {
  if (!sessions.length) return 0;
  const days = new Set(sessions.map((s) => s.session_date));
  let streak = 0;
  const cursor = new Date();
  const todayStr = formatDateInput(cursor);
  if (!days.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(formatDateInput(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Transparent Career Health Score (0–100) computed strictly from live DB state.
 */
export function computeCareerHealth(state: CareerStoreState): CareerHealthBreakdown {
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const cutoff = formatDateInput(thirtyDaysAgo);

  // 1. Learning (25 pts): target 15 hrs in last 30 days (30m/day avg baseline)
  const minsLast30 = state.sessions
    .filter((s) => s.session_date >= cutoff)
    .reduce((acc, s) => acc + (s.actual_mins || 0), 0);
  const hrsLast30 = minsLast30 / 60;
  const learningScore = Math.min(25, Math.round((hrsLast30 / 15) * 25));

  // 2. Skills (20 pts): average progress toward target levels
  const skillRatios = state.skills.map((s) =>
    s.target_level > 0 ? Math.min(1, s.proficiency / s.target_level) : 0
  );
  const avgSkillRatio = skillRatios.length
    ? skillRatios.reduce((a, b) => a + b, 0) / skillRatios.length
    : 0;
  const skillScore = Math.round(avgSkillRatio * 20);

  // 3. Projects (25 pts): shipped ratio + primary project milestones
  const activeProjects = state.projects.filter((p) => !p.is_archived);
  const shippedCount = activeProjects.filter((p) => p.status === "Shipped").length;
  const primaryProj = activeProjects.find((p) => p.is_primary);
  const primaryMilestones = primaryProj
    ? state.milestones.filter((m) => m.project_id === primaryProj.id)
    : [];
  const primaryRatio = primaryMilestones.length
    ? primaryMilestones.filter((m) => m.completed).length / primaryMilestones.length
    : 0;
  const shippedPart = Math.min(12.5, (shippedCount / 3) * 12.5);
  const primaryPart = primaryRatio * 12.5;
  const projectScore = Math.round(shippedPart + primaryPart);

  // 4. Applications (20 pts): target 10+ active/sent applications
  const sentStatuses = new Set([
    "Applied",
    "Recruiter contacted",
    "Assessment",
    "Interview scheduled",
    "Interview completed",
    "On hold",
    "Rejected",
    "Offer received",
    "Accepted",
  ]);
  const sentCount = state.applications.filter((a) => sentStatuses.has(a.status)).length;
  const appScore = Math.min(20, Math.round((sentCount / 10) * 20));

  // 5. Interview Prep (10 pts): interviews logged + prep checklist completion
  const totalChecklist = state.interviews.flatMap((i) => i.prep_checklist);
  const doneChecklist = totalChecklist.filter((c) => c.done).length;
  const prepRatio = totalChecklist.length ? doneChecklist / totalChecklist.length : state.interviews.length > 0 ? 0.5 : 0;
  const interviewBase = Math.min(5, state.interviews.length * 2.5);
  const interviewScore = Math.min(10, Math.round(interviewBase + prepRatio * 5));

  const total = learningScore + skillScore + projectScore + appScore + interviewScore;

  return {
    total,
    components: [
      {
        label: "Learning Momentum",
        score: learningScore,
        max: 25,
        weight: "25%",
        detail: `${hrsLast30.toFixed(1)}h / 15h target in last 30 days`,
      },
      {
        label: "Skill Matrix Readiness",
        score: skillScore,
        max: 20,
        weight: "20%",
        detail: `${Math.round(avgSkillRatio * 100)}% avg proficiency vs target`,
      },
      {
        label: "Projects & Milestones",
        score: projectScore,
        max: 25,
        weight: "25%",
        detail: `${shippedCount} shipped • ${Math.round(primaryRatio * 100)}% primary project`,
      },
      {
        label: "Application Pipeline",
        score: appScore,
        max: 20,
        weight: "20%",
        detail: `${sentCount} / 10 applications submitted`,
      },
      {
        label: "Interview Prep",
        score: interviewScore,
        max: 10,
        weight: "10%",
        detail: `${state.interviews.length} interviews • ${doneChecklist}/${totalChecklist.length} prep items`,
      },
    ],
  };
}

export function getProjectProgress(
  projectId: string,
  milestones: CareerStoreState["milestones"]
): { done: number; total: number; pct: number } {
  const list = milestones.filter((m) => m.project_id === projectId);
  if (!list.length) return { done: 0, total: 0, pct: 0 };
  const done = list.filter((m) => m.completed).length;
  return { done, total: list.length, pct: Math.round((done / list.length) * 100) };
}
