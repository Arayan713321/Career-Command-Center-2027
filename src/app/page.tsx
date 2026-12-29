"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Circle, ChevronDown, ChevronUp, Plus } from "lucide-react";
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
} from "recharts";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computeCareerHealth, getProjectProgress } from "@/lib/analytics";
import { formatDateInput, get2027CountdownLabel } from "@/lib/utils";

export default function OverviewPage() {
  const { state, toggleTaskDone, addTask, setQuickAddOpen, setQuickAddTab } = useCareer();
  const [inlineTask, setInlineTask] = useState("");
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  const countdownLabel = get2027CountdownLabel();
  const health = computeCareerHealth(state);

  // 4 Core KPIs
  const totalStudyHrs = useMemo(
    () => state.sessions.reduce((acc, s) => acc + (s.actual_mins || 0), 0) / 60,
    [state.sessions]
  );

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
  const appsCount = state.applications.filter((a) => sentStatuses.has(a.status)).length;
  const primaryProject = state.projects.find((p) => p.is_primary && !p.is_archived);
  const primaryProgress = primaryProject
    ? getProjectProgress(primaryProject.id, state.milestones)
    : { done: 0, total: 0, pct: 0 };

  // Analytics chart data (only rendered when expanded)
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

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineTask.trim()) return;
    addTask({
      title: inlineTask.trim(),
      description: "",
      priority: "Medium",
      status: "Todo",
      due_date: formatDateInput(),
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
      {/* 1. Calm Header — 1 primary button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {state.profile.display_name}.
          </h1>
          <p className="text-xs text-[var(--fg-muted)] mt-1.5">
            {state.profile.primary_target} · {countdownLabel}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          className="w-full sm:w-auto min-h-[40px]"
          onClick={() => {
            setQuickAddTab("task");
            setQuickAddOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </Button>
      </div>

      {/* 2. Four Clean KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Study Hours" value={`${totalStudyHrs.toFixed(1)}h`} />
        <KpiCard label="Applications" value={String(appsCount)} />
        <KpiCard label="Interviews" value={String(state.interviews.length)} />
        <KpiCard
          label="Project Progress"
          value={`${primaryProgress.pct}%`}
          sublabel={primaryProject ? primaryProject.name : undefined}
        />
      </div>

      {/* 3. Two-Column Main Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Today's Focus */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle>Today&apos;s Focus</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 flex-1">
            {state.tasks.length === 0 ? (
              <p className="text-xs text-[var(--fg-subtle)] py-6 text-center">
                No tasks yet. Add one below to keep today simple.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)]">
                {state.tasks.slice(0, 8).map((t) => {
                  const done = t.status === "Done";
                  const metaParts = [
                    t.estimated_mins ? `${t.estimated_mins}m` : null,
                    t.category,
                  ].filter(Boolean);
                  return (
                    <button
                      key={t.id}
                      onClick={() => toggleTaskDone(t.id)}
                      className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-[var(--surface-elevated)]/40 cursor-pointer transition-colors min-h-[44px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-[var(--fg-subtle)] shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            done
                              ? "line-through text-[var(--fg-subtle)]"
                              : "text-[var(--fg)]"
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-[var(--fg-subtle)] whitespace-nowrap shrink-0">
                        {metaParts.join(" · ")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleInlineAdd} className="flex gap-2 pt-2">
              <Input
                placeholder="Add a task for today..."
                value={inlineTask}
                onChange={(e) => setInlineTask(e.target.value)}
                className="min-h-[40px]"
              />
              <Button type="submit" variant="default" size="md" className="min-h-[40px]">
                Add
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right: Overall Progress (Single score + collapsed breakdown) */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader>
            <CardTitle>Overall Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[var(--fg)]">
                  {health.total}
                </span>
                <span className="text-sm text-[var(--fg-subtle)]">/ 100</span>
              </div>
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                Career Health Score
              </p>
              <div className="mt-3 h-1.5 bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-all"
                  style={{ width: `${health.total}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowBreakdown((v) => !v)}
              className="flex items-center justify-between w-full border-t border-[var(--border-color)] pt-4 text-xs text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer min-h-[36px]"
            >
              <span>{showBreakdown ? "Hide breakdown" : "Show breakdown"}</span>
              {showBreakdown ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showBreakdown && (
              <div className="space-y-4 pt-1">
                {health.components.map((c) => {
                  const pct = Math.round((c.score / c.max) * 100);
                  return (
                    <div key={c.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--fg-muted)]">
                          {c.label} · {c.weight}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--fg)]">
                          {c.score}/{c.max}
                        </span>
                      </div>
                      <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent)]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Below the fold: Collapsed-by-default Analytics */}
      <div className="border border-[var(--border-color)] bg-[var(--surface)]">
        <button
          type="button"
          onClick={() => setShowAnalytics((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer min-h-[44px]"
        >
          <span>{showAnalytics ? "Hide analytics" : "View analytics"}</span>
          {showAnalytics ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {showAnalytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-5 pt-2 border-t border-[var(--border-color)]">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--fg)]">Monthly Study Hours</div>
              <div className="h-[220px]">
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
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--fg)]">
                Weekly Consistency (Minutes)
              </div>
              <div className="h-[220px]">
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
                    <Bar dataKey="mins" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string;
  sublabel?: string;
}) {
  return (
    <Card className="p-5">
      <div className="text-[11px] font-medium text-[var(--fg-subtle)]">{label}</div>
      <div className="text-2xl font-semibold tracking-tight mt-2">{value}</div>
      {sublabel && (
        <div className="text-[11px] text-[var(--fg-subtle)] mt-1 truncate">{sublabel}</div>
      )}
    </Card>
  );
}
