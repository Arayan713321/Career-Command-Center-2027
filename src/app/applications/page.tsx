"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Calendar,
  ExternalLink,
  Trash2,
  CheckCircle2,
  Circle,
  Bell,
} from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { JOBS_TABS, SectionTabs } from "@/components/section-tabs";
import { RolesUnlockedPanel } from "@/components/roles-unlocked-panel";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type FitBreakdown,
  type JobApplication,
} from "@/lib/types";
import { formatDateInput, formatShortDate } from "@/lib/utils";

const KANBAN_GROUPS: ApplicationStatus[] = [
  "Saved",
  "Shortlisted",
  "Preparing",
  "Applied",
  "Recruiter contacted",
  "Assessment",
  "Interview scheduled",
  "Interview completed",
  "Offer received",
  "Rejected",
];

export default function ApplicationsPage() {
  const {
    state,
    addApplication,
    updateApplication,
    deleteApplication,
    addFollowup,
    toggleFollowup,
  } = useCareer();

  const [view, setView] = useState<"table" | "kanban" | "calendar">("kanban");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<JobApplication | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Follow-up input
  const [followupNote, setFollowupNote] = useState("");
  const [followupDate, setFollowupDate] = useState("");

  // Create form
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("Hyderabad");
  const [workModel, setWorkModel] = useState<"Remote" | "Hybrid" | "Onsite">("Remote");
  const [salary, setSalary] = useState("₹6–8 LPA");
  const [status, setStatus] = useState<ApplicationStatus>("Saved");
  const [url, setUrl] = useState("");
  const [jd, setJd] = useState("");
  const [resumeVersion, setResumeVersion] = useState("Master Resume");
  const [recruiter, setRecruiter] = useState("");
  const [quickPasteUrl, setQuickPasteUrl] = useState("");

  const filtered = useMemo(() => {
    return state.applications.filter((a) => {
      if (statusFilter !== "All" && a.status !== statusFilter) return false;
      if (
        search &&
        !`${a.company} ${a.role} ${a.location} ${a.notes}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [state.applications, search, statusFilter]);

  // Analytics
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
  const totalApps = state.applications.length;
  const sentCount = state.applications.filter((a) => sentStatuses.has(a.status)).length;
  const responded = state.applications.filter((a) =>
    ["Recruiter contacted", "Assessment", "Interview scheduled", "Interview completed", "Offer received", "Accepted"].includes(a.status)
  ).length;
  const rejected = state.applications.filter((a) => a.status === "Rejected").length;
  const offers = state.applications.filter((a) => ["Offer received", "Accepted"].includes(a.status)).length;
  const responseRate = sentCount ? Math.round((responded / sentCount) * 100) : 0;
  const rejectionRate = sentCount ? Math.round((rejected / sentCount) * 100) : 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addApplication({
      discovery_id: null,
      company: company.trim(),
      role: role.trim(),
      job_description: jd.trim(),
      url: url.trim(),
      location: location.trim(),
      work_model: workModel,
      salary: salary.trim(),
      experience_req: "0–2 yrs",
      required_skills: [],
      status,
      discovered_date: formatDateInput(),
      applied_date: status === "Applied" ? formatDateInput() : null,
      deadline_date: null,
      resume_version: resumeVersion.trim(),
      cover_letter_url: "",
      referral_info: "",
      recruiter_info: recruiter.trim(),
      stage: status,
      next_followup_date: null,
      notes: "",
      rejection_reason: "",
      outcome: "",
      fit_breakdown: {
        skills: 75,
        experience: 75,
        roleRelevance: 85,
        location: location.toLowerCase().includes("hyderabad") || workModel === "Remote" ? 95 : 70,
        salary: 80,
        growth: 85,
      },
    });
    setCompany("");
    setRole("");
    setUrl("");
    setJd("");
    setRecruiter("");
    setCreateOpen(false);
  };

  const handleUpdateFit = (app: JobApplication, key: keyof FitBreakdown, val: number) => {
    const nextBreakdown = { ...app.fit_breakdown, [key]: val };
    updateApplication(app.id, { fit_breakdown: nextBreakdown });
    setSelected({ ...app, fit_breakdown: nextBreakdown });
  };

  const handleAddFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !followupNote.trim()) return;
    addFollowup({
      application_id: selected.id,
      due_date: followupDate || formatDateInput(),
      note: followupNote.trim(),
      done: false,
    });
    updateApplication(selected.id, { next_followup_date: followupDate || formatDateInput() });
    setFollowupNote("");
  };

  const activeFollowups = state.followups.filter((f) => !f.done);
  const weeklyGoal = state.settings.weekly_app_goal || 10;
  const weeklyGoalPct = Math.min(100, Math.round((sentCount / weeklyGoal) * 100));
  const followupsDueToday = activeFollowups.filter((f) => f.due_date <= formatDateInput());

  const handleQuickPaste = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = quickPasteUrl.trim();
    if (!raw) return;
    let host = "Saved Company";
    try {
      host = new URL(raw).hostname.replace("www.", "").split(".")[0];
      host = host.charAt(0).toUpperCase() + host.slice(1);
    } catch {
      host = raw.slice(0, 32);
    }
    addApplication({
      discovery_id: null,
      company: host,
      role: "Implementation / Integration Engineer",
      job_description: "",
      url: raw.startsWith("http") ? raw : "",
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
      notes: "Quick-pasted from Job Applications bar.",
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
    setQuickPasteUrl("");
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={JOBS_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Job Applications</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            14 pipeline stages · Kanban, Table, and Calendar views · Editable Job Fit Score
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Application
        </Button>
      </div>

      {/* Roles Unlocked Gate */}
      <RolesUnlockedPanel />

      {/* Weekly Application Goal Meter + Quick-Paste URL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-[var(--fg)]">Weekly Application Goal</div>
            <span className="text-xs font-mono text-[var(--accent)]">
              {sentCount} / {weeklyGoal} sent
            </span>
          </div>
          <div className="h-2 bg-[var(--surface-elevated)] overflow-hidden">
            <div
              className={`h-full transition-all ${
                weeklyGoalPct >= 100 ? "bg-emerald-400" : "bg-[var(--accent)]"
              }`}
              style={{ width: `${weeklyGoalPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--fg-subtle)]">
            <span>{weeklyGoalPct}% of weekly target</span>
            {followupsDueToday.length > 0 ? (
              <span className="text-amber-400 font-medium">
                Follow up today ({followupsDueToday.length})
              </span>
            ) : (
              <span>No overdue follow-ups</span>
            )}
          </div>
        </div>

        <form
          onSubmit={handleQuickPaste}
          className="border border-[var(--border-color)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-3"
        >
          <div className="text-xs font-semibold text-[var(--fg)]">Quick-Paste Job URL</div>
          <div className="flex gap-2">
            <Input
              placeholder="Paste LinkedIn / Wellfound / careers link..."
              value={quickPasteUrl}
              onChange={(e) => setQuickPasteUrl(e.target.value)}
              className="min-h-[40px]"
            />
            <Button type="submit" variant="primary" size="md" className="min-h-[40px] shrink-0">
              Save Role
            </Button>
          </div>
        </form>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniStat label="Total Tracked" value={totalApps} />
        <MiniStat label="Submitted" value={sentCount} />
        <MiniStat label="Response Rate" value={`${responseRate}%`} />
        <MiniStat label="Rejection Rate" value={`${rejectionRate}%`} />
        <MiniStat label="Offers" value={offers} />
        <MiniStat label="Open Follow-ups" value={activeFollowups.length} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 flex-1">
          <Input
            placeholder="Search company, role, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:max-w-xs"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sm:max-w-[200px]"
          >
            <option value="All">All 14 Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>

        <div className="flex gap-1 p-1 rounded-md border border-[var(--border-color)] bg-[var(--surface)] w-fit">
          {(
            [
              ["kanban", "Kanban", LayoutGrid],
              ["table", "Table", TableIcon],
              ["calendar", "Calendar", Calendar],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                view === id
                  ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                  : "text-[var(--fg-muted)] border border-transparent"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* KANBAN VIEW */}
      {view === "kanban" && (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-3 min-w-max">
            {KANBAN_GROUPS.map((colStatus) => {
              const items = filtered.filter((a) => a.status === colStatus);
              return (
                <div
                  key={colStatus}
                  className="w-[240px] shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold text-[var(--fg)]">{colStatus}</span>
                    <Badge>{items.length}</Badge>
                  </div>
                  <div className="space-y-2 min-h-[120px]">
                    {items.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-md border border-[var(--border-color)] bg-[var(--bg)] p-2.5 space-y-2 hover:border-[var(--border-strong)]"
                      >
                        <button
                          onClick={() => setSelected(app)}
                          className="text-left w-full cursor-pointer"
                        >
                          <div className="text-xs font-semibold truncate">{app.company}</div>
                          <div className="text-[11px] text-[var(--fg-muted)] truncate">{app.role}</div>
                        </button>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-[var(--fg-subtle)] truncate">{app.location}</span>
                          <Badge variant={app.fit_score >= 80 ? "green" : "blue"}>
                            Fit {app.fit_score}
                          </Badge>
                        </div>
                        <Select
                          value={app.status}
                          onChange={(e) =>
                            updateApplication(app.id, {
                              status: e.target.value as ApplicationStatus,
                              applied_date:
                                e.target.value === "Applied" && !app.applied_date
                                  ? formatDateInput()
                                  : app.applied_date,
                            })
                          }
                          className="h-7 text-[10px]"
                        >
                          {APPLICATION_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </Select>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TABLE VIEW */}
      {view === "table" && (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            {filtered.length === 0 ? (
              <p className="text-xs text-[var(--fg-subtle)] p-8 text-center">
                No applications found. Click &quot;Add Application&quot; or import from Job Discovery.
              </p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="border-b border-[var(--border-color)] text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] bg-[var(--bg)]">
                  <tr>
                    <th className="py-2.5 px-4">Company & Role</th>
                    <th className="py-2.5 px-4">Location</th>
                    <th className="py-2.5 px-4">Salary</th>
                    <th className="py-2.5 px-4">Fit Score</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Applied</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {filtered.map((a) => (
                    <tr key={a.id} className="hover:bg-[var(--surface-elevated)]/40">
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setSelected(a)}
                          className="text-left hover:underline cursor-pointer"
                        >
                          <div className="font-semibold">{a.company}</div>
                          <div className="text-[11px] text-[var(--fg-muted)]">{a.role}</div>
                        </button>
                      </td>
                      <td className="py-3 px-4">{a.location} ({a.work_model})</td>
                      <td className="py-3 px-4 font-mono text-[11px]">{a.salary || "—"}</td>
                      <td className="py-3 px-4">
                        <Badge variant={a.fit_score >= 80 ? "green" : "blue"}>
                          {a.fit_score}/100
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Select
                          value={a.status}
                          onChange={(e) =>
                            updateApplication(a.id, { status: e.target.value as ApplicationStatus })
                          }
                          className="h-7 text-[11px] w-36"
                        >
                          {APPLICATION_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </Select>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-[var(--fg-muted)]">
                        {formatShortDate(a.applied_date)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          {a.url && (
                            <a href={a.url} target="_blank" rel="noreferrer">
                              <Button variant="ghost" size="icon" aria-label="Open link">
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </a>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(a.id)}
                            aria-label="Delete application"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {/* CALENDAR VIEW (deadlines, applied dates, follow-ups) */}
      {view === "calendar" && (
        <Card>
          <CardHeader>
            <CardTitle>Timeline & Follow-up Queue</CardTitle>
            <CardDescription>Upcoming follow-ups, deadlines, and applied dates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {state.followups.length === 0 && state.applications.length === 0 ? (
              <p className="text-xs text-[var(--fg-subtle)] py-6 text-center">
                No scheduled follow-ups or applications yet.
              </p>
            ) : (
              <>
                {state.followups.map((f) => {
                  const app = state.applications.find((a) => a.id === f.application_id);
                  return (
                    <button
                      key={f.id}
                      onClick={() => toggleFollowup(f.id)}
                      className="w-full flex items-center justify-between gap-3 rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-3 py-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {f.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Bell className="h-4 w-4 text-amber-400" />
                        )}
                        <div>
                          <div className={`text-xs font-medium ${f.done ? "line-through text-[var(--fg-subtle)]" : ""}`}>
                            {app?.company ?? "Application"}: {f.note}
                          </div>
                          <div className="text-[10px] text-[var(--fg-subtle)]">{app?.role}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[var(--fg-muted)]">
                        {formatShortDate(f.due_date)}
                      </span>
                    </button>
                  );
                })}
                {state.applications.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium">{a.company}</span>
                      <span className="text-[var(--fg-muted)]"> — {a.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge>{a.status}</Badge>
                      <span className="text-[10px] font-mono text-[var(--fg-subtle)]">
                        {formatShortDate(a.applied_date || a.discovered_date)}
                      </span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Add Job Application">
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
                <Label>Location</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div>
                <Label>Work Model</Label>
                <Select value={workModel} onChange={(e) => setWorkModel(e.target.value as typeof workModel)}>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">Onsite</option>
                </Select>
              </div>
              <div>
                <Label>Salary</Label>
                <Input value={salary} onChange={(e) => setSalary(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Status</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Resume Version</Label>
                <Input value={resumeVersion} onChange={(e) => setResumeVersion(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Job URL</Label>
                <Input placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
              </div>
              <div>
                <Label>Recruiter / Referral</Label>
                <Input placeholder="Name or LinkedIn" value={recruiter} onChange={(e) => setRecruiter(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Job Description / Notes</Label>
              <Textarea value={jd} onChange={(e) => setJd(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Application</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail / Fit Breakdown / Follow-up Drawer Modal */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent
          title={selected ? `${selected.company} — ${selected.role}` : "Application"}
          description="Edit Job Fit Score breakdown, follow-up reminders, and notes."
          className="max-w-2xl"
        >
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    ["skills", "Skills (25%)"],
                    ["experience", "Experience (15%)"],
                    ["roleRelevance", "Role Fit (25%)"],
                    ["location", "Location (15%)"],
                    ["salary", "Salary (10%)"],
                    ["growth", "Growth (10%)"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="rounded border border-[var(--border-color)] bg-[var(--bg)] p-2">
                    <Label>{label}</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={selected.fit_breakdown[key]}
                      onChange={(e) =>
                        handleUpdateFit(selected, key, Math.min(100, Math.max(0, Number(e.target.value))))
                      }
                    />
                  </div>
                ))}
              </div>

              <div>
                <Label>Notes / Outcome / Rejection Reason</Label>
                <Textarea
                  value={selected.notes}
                  onChange={(e) => {
                    updateApplication(selected.id, { notes: e.target.value });
                    setSelected({ ...selected, notes: e.target.value });
                  }}
                />
              </div>

              <div className="border-t border-[var(--border-color)] pt-3 space-y-2">
                <div className="text-xs font-semibold">Follow-up Queue (Manual — never auto-sends emails)</div>
                <form onSubmit={handleAddFollowup} className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="e.g., Follow up with recruiter on LinkedIn"
                    value={followupNote}
                    onChange={(e) => setFollowupNote(e.target.value)}
                  />
                  <Input
                    type="date"
                    className="sm:w-36"
                    value={followupDate}
                    onChange={(e) => setFollowupDate(e.target.value)}
                  />
                  <Button type="submit" variant="default" size="md">Schedule</Button>
                </form>
                <div className="space-y-1">
                  {state.followups
                    .filter((f) => f.application_id === selected.id)
                    .map((f) => (
                      <button
                        key={f.id}
                        onClick={() => toggleFollowup(f.id)}
                        className="w-full flex items-center justify-between rounded border border-[var(--border-color)] bg-[var(--bg)] px-2.5 py-1.5 text-xs cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {f.done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
                          )}
                          <span className={f.done ? "line-through text-[var(--fg-subtle)]" : ""}>
                            {f.note}
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-[var(--fg-subtle)]">
                          {formatShortDate(f.due_date)}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete job application?"
        description="This deletes the application and any scheduled follow-ups."
        onConfirm={() => deleteId && deleteApplication(deleteId)}
      />
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-3">
      <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">{label}</div>
      <div className="text-lg font-semibold mt-1">{value}</div>
    </Card>
  );
}
