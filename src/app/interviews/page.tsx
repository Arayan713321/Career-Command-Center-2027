"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle, Mic } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { JOBS_TABS, SectionTabs } from "@/components/section-tabs";
import {
  INTERVIEW_RESULTS,
  INTERVIEW_STAGES,
  type InterviewResult,
  type InterviewStage,
} from "@/lib/types";
import { formatDateInput, formatShortDate, generateId } from "@/lib/utils";

const DEFAULT_PREP = [
  "Review company product & API docs",
  "Rehearse Integration Hub / Syntrix AI walkthrough",
  "Prepare 3 SQL join & debugging examples",
  "Prepare 2 thoughtful questions for interviewer",
];

export default function InterviewsPage() {
  const { state, addInterview, updateInterview, deleteInterview, addQuestion, deleteQuestion } =
    useCareer();

  const [createOpen, setCreateOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Implementation / Integration Engineer");
  const [date, setDate] = useState("");
  const [stage, setStage] = useState<InterviewStage>("Technical");
  const [interviewer, setInterviewer] = useState("");
  const [format, setFormat] = useState("Video");
  const [weakSpots, setWeakSpots] = useState("");
  const [feedback, setFeedback] = useState("");

  const [qText, setQText] = useState<Record<string, string>>({});
  const [qTopic, setQTopic] = useState<Record<string, string>>({});

  const passedCount = state.interviews.filter((i) => i.result === "Passed").length;
  const completedCount = state.interviews.filter(
    (i) => i.result === "Passed" || i.result === "Failed"
  ).length;
  const passRate = completedCount ? Math.round((passedCount / completedCount) * 100) : 0;

  const topWeakAreas = useMemo(() => {
    const map: Record<string, number> = {};
    state.interviews.forEach((i) =>
      i.weak_spots.forEach((w) => {
        if (w.trim()) map[w.trim()] = (map[w.trim()] || 0) + 1;
      })
    );
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [state.interviews]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    addInterview({
      application_id: null,
      company: company.trim(),
      role: role.trim(),
      interview_date: `${date || formatDateInput()}T10:00:00`,
      stage,
      interviewer: interviewer.trim(),
      format,
      weak_spots: weakSpots
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      topics_to_revise: [],
      feedback: feedback.trim(),
      result: "Pending",
      next_round: "",
      prep_checklist: DEFAULT_PREP.map((label) => ({
        id: generateId(),
        label,
        done: false,
      })),
    });
    setCompany("");
    setInterviewer("");
    setWeakSpots("");
    setFeedback("");
    setCreateOpen(false);
  };

  const handleTogglePrep = (interviewId: string, itemId: string) => {
    const iv = state.interviews.find((i) => i.id === interviewId);
    if (!iv) return;
    updateInterview(interviewId, {
      prep_checklist: iv.prep_checklist.map((c) =>
        c.id === itemId ? { ...c, done: !c.done } : c
      ),
    });
  };

  const handleAddQuestion = (interviewId: string) => {
    const question = (qText[interviewId] || "").trim();
    if (!question) return;
    addQuestion({
      interview_id: interviewId,
      question,
      topic: (qTopic[interviewId] || "General").trim(),
      answer_notes: "",
      confidence: 3,
    });
    setQText((p) => ({ ...p, [interviewId]: "" }));
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={JOBS_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Interview Tracker</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Track rounds, prep checklists, questions asked, and weak areas to revise
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Log Interview
        </Button>
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">Total Interviews</div>
          <div className="text-xl font-semibold mt-1">{state.interviews.length}</div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">Pass Rate</div>
          <div className="text-xl font-semibold mt-1">{passRate}%</div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">Questions Logged</div>
          <div className="text-xl font-semibold mt-1">{state.questions.length}</div>
        </Card>
        <Card className="p-3">
          <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">Top Weak Spot</div>
          <div className="text-sm font-semibold mt-1.5 truncate">
            {topWeakAreas[0]?.[0] ?? "None logged yet"}
          </div>
        </Card>
      </div>

      {/* Interview List */}
      {state.interviews.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <Mic className="h-6 w-6 text-[var(--fg-subtle)] mx-auto" />
          <p className="text-xs text-[var(--fg-muted)]">
            No interviews logged yet. When you schedule a screening or technical round, log it here
            to track prep checklists and questions.
          </p>
          <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Log First Interview
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {state.interviews.map((iv) => {
            const qs = state.questions.filter((q) => q.interview_id === iv.id);
            return (
              <Card key={iv.id}>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 space-y-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{iv.company}</CardTitle>
                      <Badge variant="blue">{iv.stage}</Badge>
                      <Badge
                        variant={
                          iv.result === "Passed"
                            ? "green"
                            : iv.result === "Failed"
                            ? "red"
                            : "amber"
                        }
                      >
                        {iv.result}
                      </Badge>
                    </div>
                    <CardDescription className="mt-0.5">
                      {iv.role} · {formatShortDate(iv.interview_date)} · {iv.format}
                      {iv.interviewer ? ` · with ${iv.interviewer}` : ""}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={iv.result}
                      onChange={(e) =>
                        updateInterview(iv.id, { result: e.target.value as InterviewResult })
                      }
                      className="h-7 text-[11px] w-28"
                    >
                      {INTERVIEW_RESULTS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteInterview(iv.id)}
                      aria-label="Delete interview"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                      Prep Checklist
                    </div>
                    <div className="space-y-1">
                      {iv.prep_checklist.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleTogglePrep(iv.id, item.id)}
                          className="w-full flex items-center gap-2 rounded border border-[var(--border-color)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-left cursor-pointer"
                        >
                          {item.done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-[var(--fg-subtle)] shrink-0" />
                          )}
                          <span className={item.done ? "line-through text-[var(--fg-subtle)]" : ""}>
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    {iv.weak_spots.length > 0 && (
                      <div className="pt-2">
                        <div className="text-[10px] uppercase text-[var(--fg-subtle)] mb-1">Weak Spots</div>
                        <div className="flex flex-wrap gap-1">
                          {iv.weak_spots.map((w) => (
                            <Badge key={w} variant="amber">{w}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                      Questions Asked ({qs.length})
                    </div>
                    <div className="space-y-1">
                      {qs.map((q) => (
                        <div
                          key={q.id}
                          className="flex items-start justify-between gap-2 rounded border border-[var(--border-color)] bg-[var(--bg)] px-2.5 py-1.5 text-xs"
                        >
                          <div>
                            <div>{q.question}</div>
                            <span className="text-[10px] text-[var(--fg-subtle)]">{q.topic}</span>
                          </div>
                          <button
                            onClick={() => deleteQuestion(q.id)}
                            className="text-[var(--fg-subtle)] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <Input
                        placeholder="Add question asked..."
                        value={qText[iv.id] ?? ""}
                        onChange={(e) => setQText((p) => ({ ...p, [iv.id]: e.target.value }))}
                      />
                      <Input
                        placeholder="Topic"
                        className="w-28"
                        value={qTopic[iv.id] ?? ""}
                        onChange={(e) => setQTopic((p) => ({ ...p, [iv.id]: e.target.value }))}
                      />
                      <Button variant="outline" size="sm" onClick={() => handleAddQuestion(iv.id)}>
                        Add
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Log Interview">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Company</Label>
                <Input required value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <Label>Role</Label>
                <Input required value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <Label>Stage</Label>
                <Select value={stage} onChange={(e) => setStage(e.target.value as InterviewStage)}>
                  {INTERVIEW_STAGES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Format</Label>
                <Select value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="Video">Video</option>
                  <option value="Phone">Phone</option>
                  <option value="Onsite">Onsite</option>
                  <option value="Take-home">Take-home</option>
                </Select>
              </div>
            </div>
            <div>
              <Label>Interviewer</Label>
              <Input value={interviewer} onChange={(e) => setInterviewer(e.target.value)} />
            </div>
            <div>
              <Label>Weak Spots / Topics to Revise (comma separated)</Label>
              <Input value={weakSpots} onChange={(e) => setWeakSpots(e.target.value)} placeholder="SQL window functions, JWT expiry" />
            </div>
            <div>
              <Label>Feedback / Notes</Label>
              <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Interview</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
