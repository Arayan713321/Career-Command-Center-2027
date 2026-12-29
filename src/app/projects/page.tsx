"use client";

import React, { useState } from "react";
import {
  Plus,
  ExternalLink,
  CheckCircle2,
  Circle,
  Archive,
  Trash2,
  FolderGit2,
  Star,
} from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PROJECTS_TABS, SectionTabs } from "@/components/section-tabs";
import { getProjectProgress } from "@/lib/analytics";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/types";

export default function ProjectsPage() {
  const {
    state,
    addProject,
    updateProject,
    deleteProject,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
  } = useCareer();

  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});

  // Create form
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [problem, setProblem] = useState("");
  const [stack, setStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("Planned");

  const visibleProjects = [...state.projects]
    .filter((p) => (showArchived ? p.is_archived : !p.is_archived))
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProject({
      name: name.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      problem_statement: problem.trim(),
      tech_stack: stack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      github_url: githubUrl.trim(),
      live_url: liveUrl.trim(),
      start_date: new Date().toISOString().slice(0, 10),
      target_date: null,
      status,
      is_primary: false,
      learning_outcomes: "",
      architecture_notes: "",
      is_archived: false,
    });
    setName("");
    setTagline("");
    setDescription("");
    setProblem("");
    setStack("");
    setGithubUrl("");
    setLiveUrl("");
    setCreateOpen(false);
  };

  const handleAddMilestone = (projectId: string) => {
    const title = (newMilestoneText[projectId] || "").trim();
    if (!title) return;
    const count = state.milestones.filter((m) => m.project_id === projectId).length;
    addMilestone({
      project_id: projectId,
      title,
      description: "",
      sort_order: count + 1,
      completed: false,
      due_date: null,
    });
    setNewMilestoneText((prev) => ({ ...prev, [projectId]: "" }));
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={PROJECTS_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Projects & Portfolio</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Progress auto-calculates strictly from completed milestones
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowArchived((v) => !v)}
          >
            <Archive className="h-3.5 w-3.5" />
            {showArchived ? "Show Active" : "Show Archived"}
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New Project
          </Button>
        </div>
      </div>

      {visibleProjects.length === 0 ? (
        <Card className="p-8 text-center">
          <FolderGit2 className="h-6 w-6 text-[var(--fg-subtle)] mx-auto mb-2" />
          <p className="text-xs text-[var(--fg-muted)]">
            {showArchived ? "No archived projects." : "No active projects yet."}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleProjects.map((proj) => {
            const milestones = state.milestones
              .filter((m) => m.project_id === proj.id)
              .sort((a, b) => a.sort_order - b.sort_order);
            const prog = getProjectProgress(proj.id, state.milestones);
            return (
              <Card key={proj.id}>
                <CardHeader className="flex flex-col md:flex-row md:items-start justify-between gap-3 space-y-0">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">{proj.name}</CardTitle>
                      {proj.is_primary && (
                        <Badge variant="blue">
                          <Star className="h-2.5 w-2.5 mr-1" /> Primary Target Project
                        </Badge>
                      )}
                      <Badge
                        variant={
                          proj.status === "Shipped"
                            ? "green"
                            : proj.status === "In progress"
                            ? "amber"
                            : "outline"
                        }
                      >
                        {proj.status}
                      </Badge>
                    </div>
                    {proj.tagline && <CardDescription>{proj.tagline}</CardDescription>}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <Select
                      value={proj.status}
                      onChange={(e) =>
                        updateProject(proj.id, { status: e.target.value as ProjectStatus })
                      }
                      className="h-7 text-[11px] w-32"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </Select>
                    {proj.live_url && (
                      <a href={proj.live_url} target="_blank" rel="noreferrer">
                        <Button variant="outline" size="sm">
                          Live <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    )}
                    {proj.github_url && (
                      <a href={proj.github_url} target="_blank" rel="noreferrer">
                        <Button variant="outline" size="sm">
                          GitHub <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      title={proj.is_archived ? "Unarchive" : "Archive"}
                      onClick={() => updateProject(proj.id, { is_archived: !proj.is_archived })}
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete project"
                      onClick={() => setDeleteId(proj.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-400" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5">
                      <p className="text-[var(--fg-muted)]">{proj.description}</p>
                      {proj.problem_statement && (
                        <p className="text-[11px] text-[var(--fg-subtle)]">
                          <strong className="text-[var(--fg-muted)]">Problem:</strong>{" "}
                          {proj.problem_statement}
                        </p>
                      )}
                      {proj.architecture_notes && (
                        <p className="text-[11px] font-mono text-[var(--fg-subtle)] bg-[var(--bg)] border border-[var(--border-color)] rounded px-2.5 py-1.5">
                          {proj.architecture_notes}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {proj.tech_stack.map((tech) => (
                          <Badge key={tech}>{tech}</Badge>
                        ))}
                      </div>
                    </div>

                    {/* Milestones */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                          Milestones
                        </span>
                        <span className="text-[11px] font-mono text-[var(--fg-muted)]">
                          {prog.done}/{prog.total} ({prog.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>

                      <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
                        {milestones.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-2.5 py-1.5"
                          >
                            <button
                              onClick={() => toggleMilestone(m.id)}
                              className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer"
                            >
                              {m.completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-[var(--fg-subtle)] shrink-0" />
                              )}
                              <span
                                className={`text-xs truncate ${
                                  m.completed
                                    ? "line-through text-[var(--fg-subtle)]"
                                    : "text-[var(--fg)]"
                                }`}
                              >
                                {m.sort_order}. {m.title}
                              </span>
                            </button>
                            <button
                              onClick={() => deleteMilestone(m.id)}
                              className="text-[var(--fg-subtle)] hover:text-red-400 cursor-pointer"
                              aria-label="Remove milestone"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-1.5 pt-1">
                        <Input
                          placeholder="Add milestone..."
                          value={newMilestoneText[proj.id] ?? ""}
                          onChange={(e) =>
                            setNewMilestoneText((prev) => ({
                              ...prev,
                              [proj.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddMilestone(proj.id);
                            }
                          }}
                        />
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleAddMilestone(proj.id)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* New Project Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="New Project">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Project Name</Label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Tagline</Label>
              <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="One-line summary" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <Label>Problem Statement</Label>
              <Input value={problem} onChange={(e) => setProblem(e.target.value)} />
            </div>
            <div>
              <Label>Tech Stack (comma separated)</Label>
              <Input value={stack} onChange={(e) => setStack(e.target.value)} placeholder="FastAPI, PostgreSQL, Docker" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>GitHub URL</Label>
                <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
              </div>
              <div>
                <Label>Live URL</Label>
                <Input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Create Project</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete project?"
        description="This removes the project and all of its milestones."
        onConfirm={() => deleteId && deleteProject(deleteId)}
      />
    </div>
  );
}
