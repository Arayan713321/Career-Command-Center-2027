export interface DailyMission {
  dayIndex: number; // 1-based from sprint_start_date
  dateLabel: string;
  weekLabel: string;
  phaseTitle: string;
  primaryTitle: string;
  primaryCategory: string;
  primaryMinutes: number;
  resourceLabel: string;
  resourceUrl: string;
  secondaryAction: string;
  secondaryCategory: "Project" | "Application" | "Review";
}

export const WEEK_1_MISSIONS: DailyMission[] = [
  {
    dayIndex: 1,
    dateLabel: "Dec 31",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "Audit Syntrix AI repo & list 3 failure points (no AI autocomplete)",
    primaryCategory: "Debugging without AI",
    primaryMinutes: 45,
    resourceLabel: "Syntrix AI Live",
    resourceUrl: "https://syntrix-ai-nu.vercel.app/",
    secondaryAction: "Confirm target role keywords in your master resume",
    secondaryCategory: "Application",
  },
  {
    dayIndex: 2,
    dateLabel: "Jan 1",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "SQLBolt Lessons 1–6 (SELECT, WHERE, JOINs)",
    primaryCategory: "SQL / DBs",
    primaryMinutes: 45,
    resourceLabel: "Open SQLBolt",
    resourceUrl: "https://sqlbolt.com/",
    secondaryAction: "Log 1 clean SQL takeaway note without copy-pasting",
    secondaryCategory: "Project",
  },
  {
    dayIndex: 3,
    dateLabel: "Jan 2",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "SQLBolt Lessons 7–12 + write 5 real queries",
    primaryCategory: "SQL / DBs",
    primaryMinutes: 45,
    resourceLabel: "Open SQLBolt",
    resourceUrl: "https://sqlbolt.com/",
    secondaryAction: "Star 3 Hyderabad / Remote India Integration roles",
    secondaryCategory: "Application",
  },
  {
    dayIndex: 4,
    dateLabel: "Jan 3",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "HTTP methods, status codes & REST webhook basics + Postman test",
    primaryCategory: "REST / HTTP",
    primaryMinutes: 45,
    resourceLabel: "MDN HTTP Status",
    resourceUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status",
    secondaryAction: "Send 2 tailored job applications",
    secondaryCategory: "Application",
  },
  {
    dayIndex: 5,
    dateLabel: "Jan 4",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "Python refresh — requests, JSON parsing, error handling",
    primaryCategory: "Python / FastAPI",
    primaryMinutes: 45,
    resourceLabel: "Python Requests Docs",
    resourceUrl: "https://requests.readthedocs.io/en/latest/",
    secondaryAction: "Send 1 application + follow up on 1 saved role",
    secondaryCategory: "Application",
  },
  {
    dayIndex: 6,
    dateLabel: "Jan 5",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "Draft Integration Hub API endpoints & PostgreSQL schema",
    primaryCategory: "PostgreSQL",
    primaryMinutes: 45,
    resourceLabel: "Shopify Webhooks Docs",
    resourceUrl: "https://shopify.dev/docs/apps/build/webhooks",
    secondaryAction: "Check off Milestone 1 prep inside Integration Hub",
    secondaryCategory: "Project",
  },
  {
    dayIndex: 7,
    dateLabel: "Jan 6",
    weekLabel: "WEEK 1",
    phaseTitle: "SQL & REST API Foundations",
    primaryTitle: "Weekly review + shortlist 5 Hyderabad / Remote India Integration roles",
    primaryCategory: "Interview Prep",
    primaryMinutes: 45,
    resourceLabel: "Open Reviews",
    resourceUrl: "/reviews",
    secondaryAction: "Pick top 1 weakness to drill in Week 2",
    secondaryCategory: "Review",
  },
];

export interface SprintStatus {
  dayOfSprint: number; // clamped >= 1
  rawDayOffset: number; // negative if kickoff is still in the future
  weekNumber: number;
  isPreLaunch: boolean;
  daysUntilKickoff: number;
  progressPct90: number;
  phaseTitle: string;
  todayMission: DailyMission;
}

export function getSprintStatus(sprintStartDate = "2026-12-31"): SprintStatus {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(`${sprintStartDate}T00:00:00`);
  const diffDays = Math.floor(
    (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  const isPreLaunch = diffDays < 0;
  const daysUntilKickoff = isPreLaunch ? Math.abs(diffDays) : 0;
  const dayOfSprint = isPreLaunch ? 1 : diffDays + 1;
  const weekNumber = Math.ceil(dayOfSprint / 7);
  const progressPct90 = Math.min(100, Math.round((dayOfSprint / 90) * 100));

  const missionIndex = (dayOfSprint - 1) % WEEK_1_MISSIONS.length;
  const todayMission = WEEK_1_MISSIONS[missionIndex];

  const phaseTitle =
    weekNumber === 1
      ? "SQL & REST API Foundations"
      : weekNumber <= 3
      ? "FastAPI & PostgreSQL Core"
      : weekNumber <= 6
      ? "Ship Integration Hub & Webhooks"
      : "Interview Sprint & Offer Push";

  return {
    dayOfSprint,
    rawDayOffset: diffDays,
    weekNumber,
    isPreLaunch,
    daysUntilKickoff,
    progressPct90,
    phaseTitle,
    todayMission,
  };
}

export interface QuestCardData {
  id: string;
  name: string;
  category: string;
  summary: string;
  nextLessonTitle: string;
  nextLessonUrl: string;
  recommendedMins: number;
  targetSessions: number;
}

export const LEARNING_QUESTS: QuestCardData[] = [
  {
    id: "q-sql",
    name: "SQL",
    category: "SQL / DBs",
    summary: "SELECT, JOINs, GROUP BY, indexing & query debugging",
    nextLessonTitle: "SQLBolt Lessons 1–12",
    nextLessonUrl: "https://sqlbolt.com/",
    recommendedMins: 45,
    targetSessions: 6,
  },
  {
    id: "q-rest",
    name: "REST APIs",
    category: "REST / HTTP",
    summary: "Status codes, pagination, retries & idempotency keys",
    nextLessonTitle: "MDN HTTP Status Codes",
    nextLessonUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status",
    recommendedMins: 45,
    targetSessions: 4,
  },
  {
    id: "q-fastapi",
    name: "FastAPI",
    category: "Python / FastAPI",
    summary: "Async endpoints, Pydantic schemas & validation",
    nextLessonTitle: "FastAPI Official Tutorial",
    nextLessonUrl: "https://fastapi.tiangolo.com/tutorial/",
    recommendedMins: 60,
    targetSessions: 6,
  },
  {
    id: "q-pg",
    name: "PostgreSQL",
    category: "PostgreSQL",
    summary: "Relational schema design, unique constraints & migrations",
    nextLessonTitle: "PostgreSQL Official Tutorial",
    nextLessonUrl: "https://www.postgresql.org/docs/current/tutorial.html",
    recommendedMins: 45,
    targetSessions: 5,
  },
  {
    id: "q-shopify",
    name: "Shopify Webhooks",
    category: "Shopify APIs / Webhooks",
    summary: "HMAC-SHA256 verification, replay safety & retries",
    nextLessonTitle: "Shopify Webhooks Docs",
    nextLessonUrl: "https://shopify.dev/docs/apps/build/webhooks",
    recommendedMins: 45,
    targetSessions: 4,
  },
  {
    id: "q-docker",
    name: "Docker",
    category: "Docker",
    summary: "Dockerfiles, Compose & local Postgres containers",
    nextLessonTitle: "Docker Get Started",
    nextLessonUrl: "https://docs.docker.com/get-started/",
    recommendedMins: 45,
    targetSessions: 3,
  },
  {
    id: "q-debug",
    name: "Debugging",
    category: "Testing / Debugging",
    summary: "Read stack traces, logs & Postman without AI autocomplete",
    nextLessonTitle: "Audit Syntrix AI failure points",
    nextLessonUrl: "https://syntrix-ai-nu.vercel.app/",
    recommendedMins: 45,
    targetSessions: 4,
  },
];
