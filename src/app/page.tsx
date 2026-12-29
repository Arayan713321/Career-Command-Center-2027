"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Clock,
  BookOpen,
  Sliders,
  FolderGit2,
  Briefcase,
  Mic,
  Award,
  CheckCircle2,
  Circle,
  ArrowRight,
  AlertCircle,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  computeCareerHealth,
  computeStudyStreak,
  getProjectProgress,
} from "@/lib/analytics";
import { formatDateInput, getDayOfYear, getDaysLeftIn2027 } from "@/lib/utils";

const PIE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];

export default function OverviewPage() {
  const { state, toggleTaskDone, addTask, setQuickAddOpen, setQuickAddTab } = useCareer();
  const [inlineTask, setInlineTask] = useState("");

  const today = new Date();
  const todayStr = formatDateInput(today);
  const dateLabel = today.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const dayOfYear = getDayOfYear(today);
  const daysLeft = getDaysLeftIn2027(today);
  const streak = useMemo(() => computeStudyStreak(state.sessions), [state.sessions]);
  const health = computeCareerHealth(state);

  // Real DB-driven KPIs
  const totalStudyHrs = useMemo(
    () => state.sessions.reduce((acc, s) => acc + (s.actual_mins || 0), 0) / 60,
    [state.sessions]
  );
  const skillsLearning = state.skills.filter(
    (s) => s.status === "Learning" || s.status === "Practicing"
  ).length;
  const skillsCompleted = state.skills.filter((s) => s.status === "Proficient").length;
  const projectsDone = state.projects.filter((p) => !p.is_archived && p.status === "Shipped").length;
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
  const appsSent = state.applications.filter((a) => sentStatuses.has(a.status)).length;
  const offers = state.applications.filter(
    (a) => a.status === "Offer received" || a.status === "Accepted"
  ).length;
  const interviewConversion =
    appsSent > 0 ? Math.round((state.interviews.length / appsSent) * 100) : 0;

  // Monthly study hours chart data (last 6 months + current)
  const monthlyStudyData = useMemo(() => {
    const now = new Date();
    const map: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[key] = 0;
    }
    state.sessions.forEach((s) => {
      const key = s.session_date.slice(0, 7);
      if (key in map) map[key] += (s.actual_mins || 0) / 60;
    });
    return Object.entries(map).map(([k, hrs]) => ({
      month: new Date(`${k}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short" }),
      hours: Number(hrs.toFixed(1)),
    }));
  }, [state.sessions]);

  // Weekly consistency (last 7 days mins)
  const weeklyData = useMemo(() => {
    const now = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const ds = formatDateInput(d);
      const mins = state.sessions
        .filter((s) => s.session_date === ds)
        .reduce((acc, s) => acc + (s.actual_mins || 0), 0);
      days.push({
        day: d.toLocaleDateString("en-IN", { weekday: "short" }),
        mins,
      });
    }
    return days;
  }, [state.sessions]);

  // Application status breakdown
  const statusPieData = useMemo(() => {
    const counts: Record<string, number> = {};
    state.applications.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [state.applications]);

  // Skill tier progress
  const skillTierData = useMemo(() => {
    const tiers = ["Practical/Existing", "Needs improvement", "To learn"] as const;
    return tiers.map((tier) => {
      const items = state.skills.filter((s) => s.tier === tier);
      const avg = items.length
        ? items.reduce((acc, s) => acc + s.proficiency, 0) / items.length
        : 0;
      const targetAvg = items.length
        ? items.reduce((acc, s) => acc + s.target_level, 0) / items.length
        : 0;
      return {
        tier: tier === "Practical/Existing" ? "Existing" : tier === "Needs improvement" ? "Practice" : "To learn",
        current: Number(avg.toFixed(1)),
        target: Number(targetAvg.toFixed(1)),
      };
    });
  }, [state.skills]);

  // Primary project progress
  const primaryProject = state.projects.find((p) => p.is_primary && !p.is_archived);
  const primaryProgress = primaryProject
    ? getProjectProgress(primaryProject.id, state.milestones)
    : null;

  // Due follow-ups & open tasks
  const openFollowups = state.followups.filter((f) => !f.done && f.due_date <= todayStr);
  const dueRevisions = state.revisions.filter((r) => !r.completed && r.due_date <= todayStr);
  const focusTasks = state.tasks.slice(0, 6);

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineTask.trim()) return;
    addTask({
      title: inlineTask.trim(),
      description: "",
      priority: "Medium",
      status: "Todo",
      due_date: todayStr,
      estimated_mins: 30,
      actual_mins: null,
      is_recurring: false,
      recurrence_rule: "",
      category: "Learning",
      skill_id: null,
      project_id: null,
      application_id: null,
    });
    setInlineTask("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
            {dateLabel} · Day {dayOfYear} · {daysLeft} days left in 2027
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            Welcome back, {state.profile.display_name}.
          </h1>
          <p className="text-xs text-[var(--fg-muted)] mt-1">
            Primary target:{" "}
            <span className="text-[var(--fg)] font-medium">
              {state.profile.primary_target}
            </span>{" "}
            · Secondary: {state.profile.secondary_target} · {state.profile.preferred_locations.join(" / ")} · {state.profile.target_comp}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-3 py-1.5 text-xs">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-semibold">{streak}-day</span>
            <span className="text-[var(--fg-muted)]">
              {streak > 0 ? "consistency" : "fresh start ready"}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuickAddTab("session");
              setQuickAddOpen(true);
            }}
          >
            <Clock className="h-3.5 w-3.5" /> Log Study
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setQuickAddTab("application");
              setQuickAddOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> Track Job
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <KpiCard icon={Clock} label="Learning Hrs" value={`${totalStudyHrs.toFixed(1)}h`} />
        <KpiCard icon={BookOpen} label="Sessions" value={String(state.sessions.length)} />
        <KpiCard icon={Sliders} label="Skills Learning" value={String(skillsLearning)} />
        <KpiCard icon={Award} label="Proficient" value={String(skillsCompleted)} />
        <KpiCard icon={FolderGit2} label="Projects Done" value={String(projectsDone)} />
        <KpiCard icon={Briefcase} label="Apps Sent" value={String(appsSent)} />
        <KpiCard icon={Mic} label="Interviews" value={String(state.interviews.length)} />
        <KpiCard
          icon={CheckCircle2}
          label="Offers"
          value={String(offers)}
          accent={offers > 0}
        />
      </div>

      {/* Career Health + Today's Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Transparent Career Health Score */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Career Health Score</CardTitle>
              <CardDescription>Computed transparently from live workspace data</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold tracking-tight text-[var(--accent)]">
                {health.total}
              </div>
              <div className="text-[10px] text-[var(--fg-subtle)]">/ 100 pts</div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {health.components.map((c) => {
              const pct = Math.round((c.score / c.max) * 100);
              return (
                <div key={c.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--fg)]">
                      {c.label}{" "}
                      <span className="text-[10px] text-[var(--fg-subtle)]">({c.weight})</span>
                    </span>
                    <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                      {c.score}/{c.max}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[var(--fg-subtle)]">{c.detail}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Today's Focus */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Today&apos;s Focus</CardTitle>
              <CardDescription>
                Daily goal: {state.settings.daily_study_goal_mins} min study · Stay employed while transitioning
              </CardDescription>
            </div>
            <Link
              href="/roadmap"
              className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Roadmap <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4 flex-1">
            {/* Alerts */}
            {(openFollowups.length > 0 || dueRevisions.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {openFollowups.length > 0 && (
                  <Link
                    href="/applications"
                    className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{openFollowups.length} application follow-up(s) due</span>
                  </Link>
                )}
                {dueRevisions.length > 0 && (
                  <Link
                    href="/learning"
                    className="flex items-center gap-2 rounded-md border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-300"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>{dueRevisions.length} spaced revision(s) ready</span>
                  </Link>
                )}
              </div>
            )}

            {/* Primary Project Snapshot */}
            {primaryProject && primaryProgress && (
              <Link
                href="/projects"
                className="block rounded-md border border-[var(--border-color)] bg-[var(--bg)] p-3 hover:border-[var(--border-strong)] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="blue">Primary Project</Badge>
                    <span className="text-xs font-semibold">{primaryProject.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--fg-muted)]">
                    {primaryProgress.done}/{primaryProgress.total} milestones ({primaryProgress.pct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${primaryProgress.pct}%` }}
                  />
                </div>
              </Link>
            )}

            {/* Task list */}
            <div className="space-y-1.5">
              {focusTasks.length === 0 ? (
                <p className="text-xs text-[var(--fg-subtle)] py-4 text-center">
                  No tasks yet. Add one below to focus your session.
                </p>
              ) : (
                focusTasks.map((t) => {
                  const done = t.status === "Done";
                  return (
                    <button
                      key={t.id}
                      onClick={() => toggleTaskDone(t.id)}
                      className="w-full flex items-center justify-between gap-3 rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-3 py-2 text-left hover:border-[var(--border-strong)] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-[var(--fg-subtle)] shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            done ? "line-through text-[var(--fg-subtle)]" : "text-[var(--fg)]"
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant={
                            t.category === "Learning"
                              ? "blue"
                              : t.category === "Project"
                              ? "purple"
                              : "default"
                          }
                        >
                          {t.category}
                        </Badge>
                        {t.estimated_mins && (
                          <span className="text-[10px] font-mono text-[var(--fg-subtle)]">
                            {t.estimated_mins}m
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <form onSubmit={handleInlineAdd} className="flex gap-2 pt-1">
              <Input
                placeholder="Quick add today's task..."
                value={inlineTask}
                onChange={(e) => setInlineTask(e.target.value)}
              />
              <Button type="submit" variant="default" size="md">
                Add
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Study Hours</CardTitle>
            <CardDescription>Actual logged hours across the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyStudyData}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#232327" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#17171a",
                    border: "1px solid #323238",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#studyGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Consistency (Minutes)</CardTitle>
            <CardDescription>Daily goal: {state.settings.daily_study_goal_mins} mins</CardDescription>
          </CardHeader>
          <CardContent className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232327" />
                <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#17171a",
                    border: "1px solid #323238",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="mins" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skill Progress by Tier (0–5 Scale)</CardTitle>
            <CardDescription>Current proficiency vs target level</CardDescription>
          </CardHeader>
          <CardContent className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillTierData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232327" />
                <XAxis dataKey="tier" stroke="#71717a" fontSize={11} />
                <YAxis domain={[0, 5]} stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#17171a",
                    border: "1px solid #323238",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="current" name="Current" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target" fill="#323238" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Application Status & Conversion</CardTitle>
              <CardDescription>
                Interview conversion rate: {interviewConversion}% ({state.interviews.length}/{appsSent} sent)
              </CardDescription>
            </div>
            <Link href="/applications" className="text-xs text-[var(--accent)] hover:underline">
              Open pipeline
            </Link>
          </CardHeader>
          <CardContent className="h-[220px] flex items-center justify-center">
            {statusPieData.length === 0 ? (
              <div className="text-center space-y-2">
                <p className="text-xs text-[var(--fg-subtle)]">
                  No applications tracked yet. Add your first target role to see pipeline analytics.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setQuickAddTab("application");
                    setQuickAddOpen(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" /> Add Application
                </Button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={72}
                    innerRadius={42}
                    paddingAngle={2}
                  >
                    {statusPieData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#17171a",
                      border: "1px solid #323238",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <Card className="p-3">
      <div className="flex items-center justify-between text-[var(--fg-subtle)]">
        <span className="text-[10px] font-medium uppercase tracking-wide truncate">{label}</span>
        <Icon className={`h-3.5 w-3.5 shrink-0 ${accent ? "text-emerald-400" : ""}`} />
      </div>
      <div className={`text-xl font-semibold tracking-tight mt-1.5 ${accent ? "text-emerald-400" : ""}`}>
        {value}
      </div>
    </Card>
  );
}
