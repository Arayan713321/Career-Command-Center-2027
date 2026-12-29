"use client";

import React, { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { exportToCsv, formatDateInput } from "@/lib/utils";

export default function ReviewsPage() {
  const { state, saveWeeklyReview, saveMonthlyReview } = useCareer();
  const [tab, setTab] = useState<"weekly" | "monthly">("weekly");

  // Auto-aggregated live stats
  const stats = useMemo(() => {
    const studyHrs = (
      state.sessions.reduce((acc, s) => acc + (s.actual_mins || 0), 0) / 60
    ).toFixed(1);
    const doneTasks = state.tasks.filter((t) => t.status === "Done").length;
    const pendingTasks = state.tasks.filter((t) => t.status !== "Done").length;
    const shippedProjects = state.projects.filter(
      (p) => !p.is_archived && p.status === "Shipped"
    ).length;
    return {
      studyHrs,
      sessionsCount: state.sessions.length,
      skillsCount: state.skills.length,
      shippedProjects,
      applicationsCount: state.applications.length,
      interviewsCount: state.interviews.length,
      doneTasks,
      pendingTasks,
    };
  }, [state]);

  const [weekStart, setWeekStart] = useState("2026-12-28");
  const [wins, setWins] = useState("");
  const [challenges, setChallenges] = useState("");
  const [lessons, setLessons] = useState("");
  const [nextFocus, setNextFocus] = useState("");
  const [energy, setEnergy] = useState("4");

  // Monthly form
  const [monthKey, setMonthKey] = useState("2026-12");
  const [summary, setSummary] = useState("");
  const [biggestProgress, setBiggestProgress] = useState("");
  const [bottlenecks, setBottlenecks] = useState("");
  const [nextGoals, setNextGoals] = useState("");

  const handleSaveWeekly = (e: React.FormEvent) => {
    e.preventDefault();
    const end = new Date(`${weekStart}T00:00:00`);
    end.setDate(end.getDate() + 6);
    saveWeeklyReview({
      week_start: weekStart,
      week_end: formatDateInput(end),
      wins,
      challenges,
      lessons_learned: lessons,
      next_week_focus: nextFocus,
      energy_level: Number(energy) || 4,
    });
  };

  const handleSaveMonthly = (e: React.FormEvent) => {
    e.preventDefault();
    saveMonthlyReview({
      month_key: monthKey,
      summary,
      biggest_progress: biggestProgress,
      bottlenecks,
      next_month_goals: nextGoals,
    });
  };

  const handleExportCsv = () => {
    if (tab === "weekly") {
      exportToCsv(
        "weekly-reviews-2027.csv",
        state.weeklyReviews.length
          ? (state.weeklyReviews as unknown as Record<string, unknown>[])
          : [{ ...stats, note: "Snapshot exported without saved reflections" }]
      );
    } else {
      exportToCsv(
        "monthly-reviews-2027.csv",
        state.monthlyReviews.length
          ? (state.monthlyReviews as unknown as Record<string, unknown>[])
          : [{ ...stats, month_key: monthKey, note: "Snapshot exported without saved reflections" }]
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Weekly & Monthly Reviews</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Live auto-aggregated metrics + personal reflections · Export CSV or printable PDF
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </Button>
        </div>
      </div>

      {/* Aggregated Live Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <StatBox label="Study Hrs" value={`${stats.studyHrs}h`} />
        <StatBox label="Sessions" value={stats.sessionsCount} />
        <StatBox label="Skills" value={stats.skillsCount} />
        <StatBox label="Shipped" value={stats.shippedProjects} />
        <StatBox label="Applications" value={stats.applicationsCount} />
        <StatBox label="Interviews" value={stats.interviewsCount} />
        <StatBox label="Tasks Done" value={stats.doneTasks} />
        <StatBox label="Pending" value={stats.pendingTasks} />
      </div>

      {/* Tab toggle */}
      <div className="flex gap-1 p-1 rounded-md border border-[var(--border-color)] bg-[var(--surface)] w-fit no-print">
        {(["weekly", "monthly"] as const).map((id) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded text-xs font-medium capitalize cursor-pointer ${
              tab === id
                ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                : "text-[var(--fg-muted)] border border-transparent"
            }`}
          >
            {id} Review
          </button>
        ))}
      </div>

      {tab === "weekly" ? (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Reflection</CardTitle>
            <CardDescription>What moved the needle this week?</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveWeekly} className="space-y-3">
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <div>
                  <Label>Week Starting</Label>
                  <Input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} />
                </div>
                <div>
                  <Label>Energy Level (1–5)</Label>
                  <Select value={energy} onChange={(e) => setEnergy(e.target.value)}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n} / 5</option>
                    ))}
                  </Select>
                </div>
              </div>
              <div>
                <Label>Wins & Completed Outcomes</Label>
                <Textarea value={wins} onChange={(e) => setWins(e.target.value)} placeholder="Topics mastered, milestones shipped, interviews scheduled..." />
              </div>
              <div>
                <Label>Challenges / Blockers</Label>
                <Textarea value={challenges} onChange={(e) => setChallenges(e.target.value)} />
              </div>
              <div>
                <Label>Lessons Learned</Label>
                <Textarea value={lessons} onChange={(e) => setLessons(e.target.value)} />
              </div>
              <div>
                <Label>Next Week&apos;s #1 Focus</Label>
                <Input value={nextFocus} onChange={(e) => setNextFocus(e.target.value)} placeholder="e.g., Complete FastAPI CRUD + apply to 5 Hyderabad roles" />
              </div>
              <Button type="submit" variant="primary" className="no-print">Save Weekly Review</Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Reflection</CardTitle>
            <CardDescription>Big-picture trajectory check for 2027 goals</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveMonthly} className="space-y-3">
              <div className="max-w-xs">
                <Label>Month</Label>
                <Input type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
              </div>
              <div>
                <Label>Monthly Summary</Label>
                <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} />
              </div>
              <div>
                <Label>Biggest Progress</Label>
                <Textarea value={biggestProgress} onChange={(e) => setBiggestProgress(e.target.value)} />
              </div>
              <div>
                <Label>Bottlenecks</Label>
                <Textarea value={bottlenecks} onChange={(e) => setBottlenecks(e.target.value)} />
              </div>
              <div>
                <Label>Next Month Goals</Label>
                <Textarea value={nextGoals} onChange={(e) => setNextGoals(e.target.value)} />
              </div>
              <Button type="submit" variant="primary" className="no-print">Save Monthly Review</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-3">
      <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">{label}</div>
      <div className="text-lg font-semibold mt-1">{value}</div>
    </Card>
  );
}
