"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  CheckCircle2,
  Circle,
  ExternalLink,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Flame,
  Send,
  Award,
  Lock,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useCareer } from "@/components/career-provider";
import { FocusTimer } from "@/components/focus-timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  computeCareerHealth,
  computeStudyStreak,
  getProjectProgress,
} from "@/lib/analytics";
import { WEEK_1_MISSIONS, getSprintStatus } from "@/lib/sprint";
import { BADGE_DEFS, QUIZ_TRACKS } from "@/lib/progression";
import { formatDateInput } from "@/lib/utils";

export default function OverviewPage() {
  const { state, toggleTaskDone, addTask, addApplication } = useCareer();
  const [timerOpen, setTimerOpen] = useState(false);
  const [missionPrimaryDone, setMissionPrimaryDone] = useState(false);
  const [missionSecondaryDone, setMissionSecondaryDone] = useState(false);
  const [quickInput, setQuickInput] = useState("");
  const [showBreakdown, setShowBreakdown] = useState(false);

  const sprint = useMemo(
    () => getSprintStatus(state.settings.sprint_start_date || "2026-12-31"),
    [state.settings.sprint_start_date]
  );
  const mission = sprint.todayMission;
  const streak = useMemo(() => computeStudyStreak(state.sessions), [state.sessions]);
  const health = computeCareerHealth(state);

  // Key metrics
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
  const appsSent = state.applications.filter((a) => sentStatuses.has(a.status)).length;
  const offersCount = state.applications.filter(
    (a) => a.status === "Offer received" || a.status === "Accepted"
  ).length;

  const primaryProject = state.projects.find((p) => p.is_primary && !p.is_archived);
  const hubProgress = primaryProject
    ? getProjectProgress(primaryProject.id, state.milestones)
    : { done: 0, total: 10, pct: 0 };

  const avgSkillRatio = state.skills.length
    ? Math.round(
        (state.skills.reduce(
          (acc, s) => acc + (s.target_level > 0 ? Math.min(1, s.proficiency / s.target_level) : 0),
          0
        ) /
          state.skills.length) *
          100
      )
    : 0;

  const weeklyAppGoal = state.settings.weekly_app_goal || 10;
  const weeklyAppPct = Math.min(100, Math.round((appsSent / weeklyAppGoal) * 100));

  // Offer Readiness Pipeline
  const pipelineSteps = [
    { label: "Build Skills", meta: `${avgSkillRatio}% ready`, pct: avgSkillRatio, href: "/skills" },
    { label: "Ship Integration Hub", meta: `${hubProgress.done}/${hubProgress.total}`, pct: hubProgress.pct, href: "/projects" },
    { label: `Apply (${weeklyAppGoal}/wk)`, meta: `${appsSent}/${weeklyAppGoal}`, pct: weeklyAppPct, href: "/applications" },
    { label: "Interviews", meta: `${state.interviews.length} logged`, pct: state.interviews.length > 0 ? Math.min(100, state.interviews.length * 33) : 0, href: "/interviews" },
    { label: "Offer (₹6–8 LPA)", meta: offersCount > 0 ? `${offersCount} offer!` : "Target", pct: offersCount > 0 ? 100 : 0, href: "/applications" },
  ];

  // Smart Quick Capture: detects pasted URL as job link, otherwise adds task
  const handleQuickCapture = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = quickInput.trim();
    if (!raw) return;

    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      let host = "Saved Role";
      try {
        host = new URL(raw).hostname.replace("www.", "").split(".")[0];
        host = host.charAt(0).toUpperCase() + host.slice(1);
      } catch {
        // ignore
      }
      addApplication({
        discovery_id: null,
        company: host,
        role: "Integration / Implementation Engineer",
        job_description: "",
        url: raw,
        location: "Remote India",
        work_model: "Remote",
        salary: "₹6–8 LPA",
        experience_req: "0–2 yrs",
        required_skills: [],
        status: "Saved",
        discovered_date: formatDateInput(),
        applied_date: null,
        deadline_date: null,
        resume_version: "Master Resume",
        cover_letter_url: "",
        referral_info: "",
        recruiter_info: "",
        stage: "Saved",
        next_followup_date: null,
        notes: "Captured from Home Quick Capture bar.",
        rejection_reason: "",
        outcome: "",
        fit_breakdown: {
          skills: 75,
          experience: 75,
          roleRelevance: 85,
          location: 90,
          salary: 80,
          growth: 85,
        },
      });
    } else {
      addTask({
        title: raw,
        description: "",
        priority: "Medium",
        status: "Todo",
        due_date: formatDateInput(),
        estimated_mins: 30,
        actual_mins: null,
        is_recurring: false,
        recurrence_rule: "",
        category: "General",
        skill_id: null,
        project_id: null,
        application_id: null,
      });
    }
    setQuickInput("");
  };

  const handleToggleMission = (which: "primary" | "secondary") => {
    if (which === "primary") {
      const next = !missionPrimaryDone;
      setMissionPrimaryDone(next);
      if (next) toast.success("Primary mission nailed — keep rolling!");
    } else {
      const next = !missionSecondaryDone;
      setMissionSecondaryDone(next);
      if (next) toast.success("Action complete — one step closer to an offer.");
    }
  };

  const earnedSlugs = new Set((state.earnedBadges ?? []).map((b) => b.badge_slug));
  const passedTracks = new Set(
    (state.quizAttempts ?? []).filter((a) => a.passed).map((a) => a.track_slug)
  );
  const nextQuiz = QUIZ_TRACKS.find((t) => !passedTracks.has(t.slug)) ?? QUIZ_TRACKS[0];
  const longTermPct = Math.min(100, Math.round((earnedSlugs.size / BADGE_DEFS.length) * 60 + hubProgress.pct * 0.4));

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. Persistent North-Star Mission Control Banner */}
      <div className="border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--accent)]">
              North-Star Mission · Stage {Math.min(4, Math.floor(earnedSlugs.size / 2) + 1)} of 4: {sprint.phaseTitle}
            </div>
            <div className="text-sm font-semibold text-[var(--fg)] mt-1">
              {state.profile.primary_target} ({state.profile.target_comp} · {state.profile.preferred_locations.join(" / ")})
            </div>
          </div>
          <span className="text-[11px] font-mono text-[var(--fg-muted)]">
            {earnedSlugs.size}/{BADGE_DEFS.length} badges ·{" "}
            {sprint.isPreLaunch
              ? `Kickoff in ${sprint.daysUntilKickoff}d`
              : `Day ${sprint.dayOfSprint}/90`}
          </span>
        </div>

        <div className="text-xs text-[var(--fg-muted)]">
          <span className="text-[var(--fg)] font-medium">Next unlock:</span> Pass the{" "}
          <Link href={`/learning/quiz/${nextQuiz.slug}`} className="text-[var(--accent)] hover:underline font-medium">
            {nextQuiz.title} Mastery Quiz (80%+)
          </Link>{" "}
          to earn your next badge &amp; unlock higher role tiers.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-[var(--fg-subtle)]">
              <span>90-Day Sprint</span>
              <span className="font-mono">{sprint.progressPct90}%</span>
            </div>
            <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
              <div className="h-full bg-[var(--accent)]" style={{ width: `${sprint.progressPct90}%` }} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-[var(--fg-subtle)]">
              <span>Path to ₹1L+/mo Lead / FDE</span>
              <span className="font-mono">{longTermPct}%</span>
            </div>
            <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
              <div className="h-full bg-emerald-400" style={{ width: `${longTermPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Top Hero Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 py-1">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 text-xs text-[var(--fg-muted)]">
            <span className="font-mono text-[var(--fg)]">
              Week {sprint.weekNumber} · Day {sprint.dayOfSprint}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <Flame className="h-3.5 w-3.5" />
              {streak > 0 ? `${streak}d streak` : "Day 1 ready"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fg)]">
            Ready for your 60-min sprint, {state.profile.display_name}?
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Link href={`/learning/quiz/${nextQuiz.slug}`} className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full min-h-[46px] px-4">
              <Zap className="h-4 w-4 text-[var(--accent)]" /> 3-Min Quick Quiz
            </Button>
          </Link>
          <Button
            variant="primary"
            size="lg"
            className="w-full sm:w-auto min-h-[46px] px-6 font-semibold shadow-lg shadow-indigo-500/20"
            onClick={() => setTimerOpen(true)}
          >
            <Play className="h-4 w-4 fill-current" /> Start 60m Focus Timer
          </Button>
        </div>
      </div>

      {/* 3. Today's Mission Card (1 Primary + 1 Small Project/Job Action) */}
      <div className="border border-[var(--border-strong)] bg-[var(--surface)]">
        <div className="px-5 py-4 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Today&apos;s Mission · {mission.dateLabel}
            </div>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              Execute these two moves before closing your laptop.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--fg-subtle)]">
            {Number(missionPrimaryDone) + Number(missionSecondaryDone)} / 2 done
          </span>
        </div>

        <div className="divide-y divide-[var(--border-color)]">
          {/* Primary Learning Task */}
          <div
            className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
              missionPrimaryDone ? "bg-emerald-500/6" : "hover:bg-[var(--surface-elevated)]/40"
            }`}
          >
            <button
              type="button"
              onClick={() => handleToggleMission("primary")}
              className="flex items-start sm:items-center gap-3.5 text-left flex-1 cursor-pointer min-h-[44px]"
            >
              {missionPrimaryDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5 sm:mt-0 animate-check-pop" />
              ) : (
                <Circle className="h-5 w-5 text-[var(--fg-subtle)] shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div>
                <div
                  className={`text-sm font-medium ${
                    missionPrimaryDone ? "line-through text-[var(--fg-subtle)]" : "text-[var(--fg)]"
                  }`}
                >
                  {mission.primaryTitle}
                </div>
                <div className="text-xs text-[var(--fg-subtle)] mt-0.5">
                  {mission.primaryMinutes}m · {mission.primaryCategory} · Primary
                </div>
              </div>
            </button>
            <div className="flex items-center gap-2 shrink-0">
              {mission.resourceUrl.startsWith("/") ? (
                <Link href={mission.resourceUrl}>
                  <Button variant="outline" size="sm" className="min-h-[38px]">
                    {mission.resourceLabel} <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              ) : (
                <a href={mission.resourceUrl} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm" className="min-h-[38px]">
                    {mission.resourceLabel} <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              )}
            </div>
          </div>

          {/* Secondary Project / Job Action */}
          <div
            className={`px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
              missionSecondaryDone ? "bg-emerald-500/6" : "hover:bg-[var(--surface-elevated)]/40"
            }`}
          >
            <button
              type="button"
              onClick={() => handleToggleMission("secondary")}
              className="flex items-start sm:items-center gap-3.5 text-left flex-1 cursor-pointer min-h-[44px]"
            >
              {missionSecondaryDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5 sm:mt-0 animate-check-pop" />
              ) : (
                <Circle className="h-5 w-5 text-[var(--fg-subtle)] shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div>
                <div
                  className={`text-sm font-medium ${
                    missionSecondaryDone
                      ? "line-through text-[var(--fg-subtle)]"
                      : "text-[var(--fg)]"
                  }`}
                >
                  {mission.secondaryAction}
                </div>
                <div className="text-xs text-[var(--fg-subtle)] mt-0.5">
                  15m · {mission.secondaryCategory} · Quick Win
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Offer Readiness Pipeline (Single Crisp Horizontal Strip) */}
      <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[var(--fg)]">Offer Readiness Pipeline</div>
          <span className="text-[11px] font-mono text-[var(--fg-subtle)]">
            Target: {state.profile.target_comp} · {state.profile.preferred_locations.join(" / ")}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {pipelineSteps.map((step, i) => (
            <Link
              key={step.label}
              href={step.href}
              className="group block border border-[var(--border-color)] bg-[var(--bg)] p-3 hover:border-[var(--accent)]/60 transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] text-[var(--fg-subtle)]">
                <span>0{i + 1}</span>
                <span className="font-mono text-[var(--fg-muted)]">{step.meta}</span>
              </div>
              <div className="text-xs font-medium text-[var(--fg)] mt-1.5 group-hover:text-[var(--accent)] transition-colors">
                {step.label}
              </div>
              <div className="mt-2.5 h-1 bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    step.pct >= 100 ? "bg-emerald-400" : "bg-[var(--accent)]"
                  }`}
                  style={{ width: `${Math.min(100, step.pct)}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 4.5 Badge Vault Strip */}
      <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[var(--fg)]">
            Proof-of-Skill Badges ({earnedSlugs.size} / {BADGE_DEFS.length})
          </div>
          <Link href="/learning" className="text-xs text-[var(--accent)] hover:underline">
            Take quizzes
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {BADGE_DEFS.map((b) => {
            const earned = earnedSlugs.has(b.slug);
            return (
              <div
                key={b.slug}
                title={b.requirement}
                className={`border p-2.5 text-center space-y-1 ${
                  earned
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-[var(--border-color)] bg-[var(--bg)] text-[var(--fg-subtle)]"
                }`}
              >
                {earned ? (
                  <Award className="h-4 w-4 mx-auto text-emerald-400" />
                ) : (
                  <Lock className="h-3.5 w-3.5 mx-auto opacity-60" />
                )}
                <div className="text-[11px] font-medium truncate">{b.shortLabel}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Quick Capture Bar */}
      <form
        onSubmit={handleQuickCapture}
        className="flex gap-2 border border-[var(--border-color)] bg-[var(--surface)] p-2.5"
      >
        <Input
          placeholder="Quick capture: paste a job URL or type a task / note..."
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          className="border-transparent bg-transparent focus-visible:border-transparent min-h-[40px]"
        />
        <Button type="submit" variant="primary" size="md" className="min-h-[40px] shrink-0">
          <Send className="h-3.5 w-3.5" /> Capture
        </Button>
      </form>

      {/* Extra Daily Tasks & Week 1 Lineup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Week 1 Sprint Lineup */}
        <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              Week 1 Lineup (Dec 31 – Jan 6)
            </h2>
            <Link href="/roadmap" className="text-xs text-[var(--accent)] hover:underline">
              Full roadmap
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)]">
            {WEEK_1_MISSIONS.map((m) => {
              const isToday = m.dayIndex === mission.dayIndex && sprint.weekNumber === 1;
              return (
                <div
                  key={m.dayIndex}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs ${
                    isToday ? "bg-[var(--accent)]/10 border-l-2 border-l-[var(--accent)]" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-[10px] text-[var(--fg-subtle)] w-11 shrink-0">
                      {m.dateLabel}
                    </span>
                    <span className={`truncate ${isToday ? "text-[var(--fg)] font-medium" : "text-[var(--fg-muted)]"}`}>
                      {m.primaryTitle}
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--fg-subtle)] shrink-0">
                    {m.primaryMinutes}m
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Captured Tasks */}
        <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              Action Queue ({state.tasks.filter((t) => t.status !== "Done").length} open)
            </h2>
            <span className="text-[11px] font-mono text-[var(--fg-subtle)]">
              Health {health.total}/100
            </span>
          </div>
          {state.tasks.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)] py-6 text-center">
              Queue clear. Use Quick Capture above to drop a task or job URL.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-color)] border border-[var(--border-color)]">
              {state.tasks.slice(0, 6).map((t) => {
                const done = t.status === "Done";
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTaskDone(t.id)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-[var(--surface-elevated)]/40 cursor-pointer min-h-[42px]"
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
                    <span className="text-[10px] text-[var(--fg-subtle)] shrink-0">
                      {t.estimated_mins ? `${t.estimated_mins}m · ` : ""}
                      {t.category}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Collapsible Health Score Breakdown */}
          <button
            type="button"
            onClick={() => setShowBreakdown((v) => !v)}
            className="w-full flex items-center justify-between pt-2 text-xs text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
          >
            <span>
              {showBreakdown
                ? "Hide score breakdown"
                : `Show score breakdown (${totalStudyHrs.toFixed(1)}h logged)`}
            </span>
            {showBreakdown ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
          {showBreakdown && (
            <div className="space-y-2.5 pt-1">
              {health.components.map((c) => (
                <div key={c.label} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[var(--fg-muted)]">
                      {c.label} · {c.weight}
                    </span>
                    <span className="font-mono text-[var(--fg)]">
                      {c.score}/{c.max}
                    </span>
                  </div>
                  <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)]"
                      style={{ width: `${Math.round((c.score / c.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <FocusTimer
        open={timerOpen}
        onClose={() => setTimerOpen(false)}
        defaultTopic={mission.primaryTitle}
        defaultCategory={mission.primaryCategory}
        defaultMinutes={60}
      />
    </div>
  );
}
