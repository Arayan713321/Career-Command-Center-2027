"use client";

import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { useCareer } from "@/components/career-provider";
import { APPLICATION_STATUSES, LEARNING_STATUSES } from "@/lib/types";
import { formatDateInput } from "@/lib/utils";

export function QuickAddModal() {
  const {
    state,
    quickAddOpen,
    setQuickAddOpen,
    quickAddTab,
    setQuickAddTab,
    addTask,
    addSession,
    addApplication,
  } = useCareer();

  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState<"Learning" | "Project" | "Application" | "Interview" | "Follow-up" | "General">("Learning");
  const [taskPriority, setTaskPriority] = useState<"Low" | "Medium" | "High" | "Urgent">("Medium");
  const [taskDue, setTaskDue] = useState("");
  const [taskEst, setTaskEst] = useState("45");

  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState(state.tracks[0]?.name ?? "SQL / DBs");
  const [mins, setMins] = useState("60");
  const [resourceUrl, setResourceUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [confidence, setConfidence] = useState("3");

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("Remote India");
  const [status, setStatus] = useState<(typeof APPLICATION_STATUSES)[number]>("Applied");
  const [salary, setSalary] = useState("₹6–8 LPA");
  const [appUrl, setAppUrl] = useState("");

  const submitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      description: "",
      priority: taskPriority,
      status: "Todo",
      due_date: taskDue || null,
      estimated_mins: Number(taskEst) || 30,
      actual_mins: null,
      is_recurring: false,
      recurrence_rule: "",
      category: taskCategory,
      skill_id: null,
      project_id: null,
      application_id: null,
    });
    setTaskTitle("");
    setQuickAddOpen(false);
  };

  const submitSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const track = state.tracks.find((t) => t.name === category);
    const nextRev = new Date();
    nextRev.setDate(nextRev.getDate() + 5);
    addSession({
      track_id: track?.id ?? null,
      topic: topic.trim(),
      category,
      session_date: formatDateInput(),
      resource_title: resourceUrl ? "Resource Link" : "",
      resource_url: resourceUrl.trim(),
      resource_platform: "Docs",
      planned_mins: Number(mins) || 60,
      actual_mins: Number(mins) || 60,
      notes: notes.trim(),
      concepts_understood: "",
      practice_done: "",
      confidence: Number(confidence) || 3,
      status: LEARNING_STATUSES[2],
      next_revision_date: formatDateInput(nextRev),
    });
    setTopic("");
    setResourceUrl("");
    setNotes("");
    setQuickAddOpen(false);
  };

  const submitApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addApplication({
      discovery_id: null,
      company: company.trim(),
      role: role.trim(),
      job_description: "",
      url: appUrl.trim(),
      location: location.trim(),
      work_model: location.toLowerCase().includes("remote") ? "Remote" : "Hybrid",
      salary: salary.trim(),
      experience_req: "0–2 yrs",
      required_skills: [],
      status,
      discovered_date: formatDateInput(),
      applied_date: status === "Applied" ? formatDateInput() : null,
      deadline_date: null,
      resume_version: "Master Resume",
      cover_letter_url: "",
      referral_info: "",
      recruiter_info: "",
      stage: status,
      next_followup_date: null,
      notes: "",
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
    setCompany("");
    setRole("");
    setAppUrl("");
    setQuickAddOpen(false);
  };

  return (
    <Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
      <DialogContent
        title="Quick Add"
        description="Log a daily task, learning session, or job application from anywhere."
      >
        <div className="flex gap-1 p-1 rounded-md bg-[var(--bg)] border border-[var(--border-color)] mb-4">
          {(
            [
              ["task", "Daily Task"],
              ["session", "Learning Session"],
              ["application", "Job Application"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setQuickAddTab(id)}
              className={`flex-1 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                quickAddTab === id
                  ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {quickAddTab === "task" && (
          <form onSubmit={submitTask} className="space-y-3">
            <div>
              <Label>Task Title</Label>
              <Input
                autoFocus
                required
                placeholder="e.g., Practice 5 SQL LEFT JOIN queries"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Select
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value as typeof taskCategory)}
                >
                  {["Learning", "Project", "Application", "Interview", "Follow-up", "General"].map(
                    (c) => (
                      <option key={c} value={c}>{c}</option>
                    )
                  )}
                </Select>
              </div>
              <div>
                <Label>Priority</Label>
                <Select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as typeof taskPriority)}
                >
                  {["Low", "Medium", "High", "Urgent"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Due Date</Label>
                <Input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} />
              </div>
              <div>
                <Label>Est. Minutes</Label>
                <Input
                  type="number"
                  min={5}
                  value={taskEst}
                  onChange={(e) => setTaskEst(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setQuickAddOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Add Task</Button>
            </div>
          </form>
        )}

        {quickAddTab === "session" && (
          <form onSubmit={submitSession} className="space-y-3">
            <div>
              <Label>Topic Studied</Label>
              <Input
                autoFocus
                required
                placeholder="e.g., Shopify webhook HMAC verification"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label>Track</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {state.tracks.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Actual Mins</Label>
                <Input type="number" min={5} value={mins} onChange={(e) => setMins(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Resource URL</Label>
                <Input
                  placeholder="https://..."
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                />
              </div>
              <div>
                <Label>Confidence (1–5)</Label>
                <Select value={confidence} onChange={(e) => setConfidence(e.target.value)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Notes / Takeaways</Label>
              <Textarea
                placeholder="Key concepts understood and practice completed..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setQuickAddOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Log Session</Button>
            </div>
          </form>
        )}

        {quickAddTab === "application" && (
          <form onSubmit={submitApp} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Company</Label>
                <Input
                  autoFocus
                  required
                  placeholder="Company name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
              <div>
                <Label>Role</Label>
                <Input
                  required
                  placeholder="Integration Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Location</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as typeof status)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Salary / Range</Label>
                <Input value={salary} onChange={(e) => setSalary(e.target.value)} />
              </div>
              <div>
                <Label>Job URL</Label>
                <Input
                  placeholder="https://..."
                  value={appUrl}
                  onChange={(e) => setAppUrl(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setQuickAddOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Application</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
