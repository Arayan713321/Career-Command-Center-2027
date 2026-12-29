"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, ExternalLink, Trash2, CheckCircle2, Circle, BookOpen, Play, Award, Lock, Zap } from "lucide-react";
import { FocusTimer } from "@/components/focus-timer";
import { BADGE_DEFS, QUIZ_TRACKS } from "@/lib/progression";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LEARN_TABS, SectionTabs } from "@/components/section-tabs";
import { LEARNING_STATUSES, type LearningStatus } from "@/lib/types";
import { formatDateInput, formatShortDate } from "@/lib/utils";

export default function LearningPage() {
  const {
    state,
    addSession,
    deleteSession,
    addResource,
    toggleResource,
    deleteResource,
    toggleRevision,
  } = useCareer();

  const [filterTrack, setFilterTrack] = useState("All");
  const [search, setSearch] = useState("");
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeQuest, setActiveQuest] = useState<{
    topic: string;
    category: string;
    mins: number;
  } | null>(null);

  // New session form
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState(state.tracks[0]?.name ?? "SQL / DBs");
  const [sessionDate, setSessionDate] = useState("");
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [resourcePlatform, setResourcePlatform] = useState("Docs");
  const [plannedMins, setPlannedMins] = useState("60");
  const [actualMins, setActualMins] = useState("60");
  const [notes, setNotes] = useState("");
  const [concepts, setConcepts] = useState("");
  const [practice, setPractice] = useState("");
  const [confidence, setConfidence] = useState("3");
  const [status, setStatus] = useState<LearningStatus>("Completed");
  const [nextRevision, setNextRevision] = useState("");

  // New resource form
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resPlatform, setResPlatform] = useState("Docs");
  const [resNotes, setResNotes] = useState("");

  // Color-coded 28-day study calendar
  const calendarDays = useMemo(() => {
    const today = new Date();
    const goal = state.settings.daily_study_goal_mins || 60;
    const days = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const ds = formatDateInput(d);
      const mins = state.sessions
        .filter((s) => s.session_date === ds)
        .reduce((acc, s) => acc + (s.actual_mins || 0), 0);
      let level: "none" | "partial" | "met" | "extra" = "none";
      if (mins >= goal * 1.4) level = "extra";
      else if (mins >= goal) level = "met";
      else if (mins > 0) level = "partial";
      days.push({ date: ds, label: d.getDate(), mins, level });
    }
    return days;
  }, [state.sessions, state.settings.daily_study_goal_mins]);

  const filteredSessions = useMemo(() => {
    return state.sessions.filter((s) => {
      if (filterTrack !== "All" && s.category !== filterTrack) return false;
      if (
        search &&
        !`${s.topic} ${s.category} ${s.notes} ${s.resource_title}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [state.sessions, filterTrack, search]);

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const track = state.tracks.find((t) => t.name === category);
    addSession({
      track_id: track?.id ?? null,
      topic: topic.trim(),
      category,
      session_date: sessionDate || formatDateInput(),
      resource_title: resourceTitle.trim(),
      resource_url: resourceUrl.trim(),
      resource_platform: resourcePlatform,
      planned_mins: Number(plannedMins) || 0,
      actual_mins: Number(actualMins) || 0,
      notes: notes.trim(),
      concepts_understood: concepts.trim(),
      practice_done: practice.trim(),
      confidence: Number(confidence) || 3,
      status,
      next_revision_date: nextRevision || null,
    });
    setTopic("");
    setResourceTitle("");
    setResourceUrl("");
    setNotes("");
    setConcepts("");
    setPractice("");
    setSessionModalOpen(false);
  };

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim() || !resUrl.trim()) return;
    addResource({
      track_id: null,
      title: resTitle.trim(),
      url: resUrl.trim(),
      platform: resPlatform,
      resource_type: resPlatform,
      is_completed: false,
      notes: resNotes.trim(),
    });
    setResTitle("");
    setResUrl("");
    setResNotes("");
    setResourceModalOpen(false);
  };

  const totalHours = (
    state.sessions.reduce((acc, s) => acc + (s.actual_mins || 0), 0) / 60
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <SectionTabs items={LEARN_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">My Learning</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            {state.sessions.length} sessions · {totalHours} total hrs logged across 14 structured tracks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setResourceModalOpen(true)}>
            <BookOpen className="h-3.5 w-3.5" /> Add Resource
          </Button>
          <Button variant="primary" size="sm" onClick={() => setSessionModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Log Session
          </Button>
        </div>
      </div>

      {/* Visual Quest Board: Study -> Quiz -> Badge */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Study → Quiz → Mastery Board
          </h2>
          <span className="text-[11px] text-[var(--fg-subtle)]">
            Score 80%+ to prove mastery &amp; earn badges
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {QUIZ_TRACKS.map((q) => {
            const best = (state.quizAttempts ?? [])
              .filter((a) => a.track_slug === q.slug)
              .sort((a, b) => b.score_pct - a.score_pct)[0];
            const passed = Boolean(best?.passed);
            return (
              <div
                key={q.slug}
                className={`border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  passed
                    ? "border-emerald-500/40 bg-emerald-500/6"
                    : "border-[var(--border-color)] bg-[var(--surface)] hover:border-[var(--accent)]/50"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--fg)]">{q.title}</span>
                    <span
                      className={`text-[11px] font-mono ${
                        passed ? "text-emerald-400" : "text-[var(--fg-muted)]"
                      }`}
                    >
                      {best ? `${best.score_pct}%` : "Not tried"}
                    </span>
                  </div>
                  <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        passed ? "bg-emerald-400" : "bg-[var(--accent)]"
                      }`}
                      style={{ width: `${best?.score_pct ?? 0}%` }}
                    />
                  </div>
                  <a
                    href={q.studyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  >
                    <span className="truncate">Study: {q.studyTitle}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 ml-1" />
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[var(--border-color)]">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-[38px]"
                    onClick={() =>
                      setActiveQuest({
                        topic: `${q.title}: ${q.studyTitle}`,
                        category: q.category,
                        mins: 45,
                      })
                    }
                  >
                    <Play className="h-3 w-3 fill-current" /> Focus
                  </Button>
                  <Link href={`/learning/quiz/${q.slug}`}>
                    <Button variant="primary" size="sm" className="w-full min-h-[38px]">
                      <Zap className="h-3 w-3" /> {passed ? "Retake" : "Quiz"}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Earned Badges Vault */}
      <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
          Proof-of-Skill Badge Vault ({(state.earnedBadges ?? []).length} / {BADGE_DEFS.length})
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BADGE_DEFS.map((b) => {
            const earned = (state.earnedBadges ?? []).some((e) => e.badge_slug === b.slug);
            return (
              <div
                key={b.slug}
                className={`border p-3 flex items-start gap-2.5 ${
                  earned
                    ? "border-emerald-500/40 bg-emerald-500/8"
                    : "border-[var(--border-color)] bg-[var(--bg)]"
                }`}
              >
                {earned ? (
                  <Award className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="h-4 w-4 text-[var(--fg-subtle)] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--fg)]">{b.title}</div>
                  <div className="text-[11px] text-[var(--fg-subtle)] mt-0.5">
                    {earned ? "Earned" : `Locked · ${b.requirement}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Study Calendar + Spaced Revisions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>28-Day Study Consistency</CardTitle>
              <CardDescription>Daily goal: {state.settings.daily_study_goal_mins} min</CardDescription>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-[var(--fg-subtle)]">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-[var(--surface-elevated)] border border-[var(--border-color)]" /> None</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500/35" /> Partial</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/75" /> Met</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Extra</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {calendarDays.map((d) => {
                const bg =
                  d.level === "extra"
                    ? "bg-emerald-400 text-zinc-950 font-semibold"
                    : d.level === "met"
                    ? "bg-emerald-500/75 text-white"
                    : d.level === "partial"
                    ? "bg-blue-500/35 text-blue-100"
                    : "bg-[var(--bg)] text-[var(--fg-subtle)] border border-[var(--border-color)]";
                return (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.mins} mins`}
                    className={`h-9 rounded-md flex flex-col items-center justify-center text-[10px] ${bg}`}
                  >
                    <span>{d.label}</span>
                    {d.mins > 0 && <span className="text-[8px] opacity-80">{d.mins}m</span>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spaced Revisions</CardTitle>
            <CardDescription>Topics queued for active recall</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[200px] overflow-y-auto">
            {state.revisions.length === 0 ? (
              <p className="text-xs text-[var(--fg-subtle)] py-4 text-center">
                Log a session with a revision date to build your review queue.
              </p>
            ) : (
              state.revisions.map((r) => (
                <button
                  key={r.id}
                  onClick={() => toggleRevision(r.id)}
                  className="w-full flex items-start gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg)] p-2 text-left hover:border-[var(--border-strong)] cursor-pointer"
                >
                  {r.completed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-[var(--fg-subtle)] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className={`text-xs truncate ${r.completed ? "line-through text-[var(--fg-subtle)]" : ""}`}>
                      {r.topic}
                    </div>
                    <div className="text-[10px] text-[var(--fg-subtle)]">
                      Due {formatShortDate(r.due_date)}
                    </div>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters & Sessions */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          placeholder="Search topics, notes, resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <Select
          value={filterTrack}
          onChange={(e) => setFilterTrack(e.target.value)}
          className="sm:max-w-[220px]"
        >
          <option value="All">All Tracks (14)</option>
          {state.tracks.map((t) => (
            <option key={t.id} value={t.name}>{t.name}</option>
          ))}
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Study Sessions</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {filteredSessions.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)] p-6 text-center">
              No sessions match your filters.
            </p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[var(--border-color)] text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] bg-[var(--bg)]">
                <tr>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Topic & Notes</th>
                  <th className="py-2.5 px-4">Track</th>
                  <th className="py-2.5 px-4">Time (Actual/Plan)</th>
                  <th className="py-2.5 px-4">Confidence</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {filteredSessions.map((s) => (
                  <tr key={s.id} className="hover:bg-[var(--surface-elevated)]/40">
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-[var(--fg-muted)]">
                      {formatShortDate(s.session_date)}
                    </td>
                    <td className="py-3 px-4 max-w-md">
                      <div className="font-medium text-[var(--fg)]">{s.topic}</div>
                      {s.notes && (
                        <div className="text-[11px] text-[var(--fg-muted)] mt-0.5 line-clamp-2">
                          {s.notes}
                        </div>
                      )}
                      {s.resource_url && (
                        <a
                          href={s.resource_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-[var(--accent)] hover:underline mt-1"
                        >
                          {s.resource_title || s.resource_platform} <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant="outline">{s.category}</Badge>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px]">
                      {s.actual_mins}m / {s.planned_mins}m
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{s.confidence}/5</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge
                        variant={
                          s.status === "Completed"
                            ? "green"
                            : s.status === "Needs revision"
                            ? "amber"
                            : "blue"
                        }
                      >
                        {s.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(s.id)}
                        aria-label="Delete session"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Saved Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Learning Resources</CardTitle>
          <CardDescription>Docs, YouTube, SQLBolt, HackerRank, Postman, GitHub</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {state.resources.map((r) => (
            <div
              key={r.id}
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg)] p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => toggleResource(r.id)}
                    className="flex items-center gap-1.5 text-left cursor-pointer"
                  >
                    {r.is_completed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-[var(--fg-subtle)] shrink-0" />
                    )}
                    <span className={`text-xs font-medium ${r.is_completed ? "line-through text-[var(--fg-subtle)]" : ""}`}>
                      {r.title}
                    </span>
                  </button>
                  <button onClick={() => deleteResource(r.id)} className="text-[var(--fg-subtle)] hover:text-red-400 cursor-pointer">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                {r.notes && <p className="text-[11px] text-[var(--fg-muted)] mt-1">{r.notes}</p>}
              </div>
              <div className="flex items-center justify-between">
                <Badge>{r.platform}</Badge>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  Open <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Log Session Modal */}
      <Dialog open={sessionModalOpen} onOpenChange={setSessionModalOpen}>
        <DialogContent title="Log Learning Session" description="Track time, practice done, confidence, and next revision date.">
          <form onSubmit={handleSaveSession} className="space-y-3">
            <div>
              <Label>Topic</Label>
              <Input required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., PostgreSQL indexes & EXPLAIN" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Track / Category</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {state.tracks.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Planned (mins)</Label>
                <Input type="number" min={0} value={plannedMins} onChange={(e) => setPlannedMins(e.target.value)} />
              </div>
              <div>
                <Label>Actual (mins)</Label>
                <Input type="number" min={0} value={actualMins} onChange={(e) => setActualMins(e.target.value)} />
              </div>
              <div>
                <Label>Confidence (1–5)</Label>
                <Select value={confidence} onChange={(e) => setConfidence(e.target.value)}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label>Resource URL</Label>
                <Input placeholder="https://..." value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} />
              </div>
              <div>
                <Label>Platform</Label>
                <Select value={resourcePlatform} onChange={(e) => setResourcePlatform(e.target.value)}>
                  {["Docs", "YouTube", "SQLBolt", "HackerRank", "Postman", "GitHub", "Other"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Resource Title</Label>
                <Input value={resourceTitle} onChange={(e) => setResourceTitle(e.target.value)} placeholder="Lesson / Video name" />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value as LearningStatus)}>
                  {LEARNING_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label>Concepts Understood</Label>
              <Input value={concepts} onChange={(e) => setConcepts(e.target.value)} placeholder="What clicked today?" />
            </div>
            <div>
              <Label>Practice Done</Label>
              <Input value={practice} onChange={(e) => setPractice(e.target.value)} placeholder="Hands-on exercises / code written" />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div>
              <Label>Next Spaced Revision Date</Label>
              <Input type="date" value={nextRevision} onChange={(e) => setNextRevision(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setSessionModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Session</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Resource Modal */}
      <Dialog open={resourceModalOpen} onOpenChange={setResourceModalOpen}>
        <DialogContent title="Add Learning Resource">
          <form onSubmit={handleSaveResource} className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input required value={resTitle} onChange={(e) => setResTitle(e.target.value)} placeholder="e.g., Postman Learning Center" />
            </div>
            <div>
              <Label>URL</Label>
              <Input required type="url" value={resUrl} onChange={(e) => setResUrl(e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <Label>Platform</Label>
              <Select value={resPlatform} onChange={(e) => setResPlatform(e.target.value)}>
                {["Docs", "YouTube", "SQLBolt", "HackerRank", "Postman", "GitHub", "Interactive"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea value={resNotes} onChange={(e) => setResNotes(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setResourceModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Resource</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete learning session?"
        description="This will remove the session and any linked spaced revision reminder."
        onConfirm={() => deleteId && deleteSession(deleteId)}
      />

      <FocusTimer
        open={Boolean(activeQuest)}
        onClose={() => setActiveQuest(null)}
        defaultTopic={activeQuest?.topic}
        defaultCategory={activeQuest?.category}
        defaultMinutes={activeQuest?.mins ?? 45}
      />
    </div>
  );
}
