"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2, Edit3 } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { LEARN_TABS, SectionTabs } from "@/components/section-tabs";
import { SKILL_STATUSES, SKILL_TIERS, type Skill, type SkillStatus, type SkillTier } from "@/lib/types";
import { formatDateInput, formatShortDate } from "@/lib/utils";

export default function SkillsPage() {
  const { state, addSkill, updateSkill, deleteSkill } = useCareer();
  const [tierFilter, setTierFilter] = useState<string>("All");
  const [editing, setEditing] = useState<Skill | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create form
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Backend");
  const [tier, setTier] = useState<SkillTier>("Needs improvement");
  const [prof, setProf] = useState("1");
  const [target, setTarget] = useState("4");
  const [evidence, setEvidence] = useState("");

  // Edit note
  const [editNote, setEditNote] = useState("");

  const filtered = useMemo(
    () =>
      tierFilter === "All"
        ? state.skills
        : state.skills.filter((s) => s.tier === tierFilter),
    [state.skills, tierFilter]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSkill({
      name: name.trim(),
      category: category.trim() || "General",
      tier,
      proficiency: Number(prof) || 0,
      target_level: Number(target) || 4,
      status: Number(prof) >= 3.5 ? "Proficient" : Number(prof) > 0 ? "Learning" : "Not started",
      last_practiced_date: null,
      next_revision_date: null,
      evidence_notes: evidence.trim(),
      linked_resource_urls: [],
    });
    setName("");
    setEvidence("");
    setCreateOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateSkill(
      editing.id,
      {
        proficiency: editing.proficiency,
        target_level: editing.target_level,
        status: editing.status,
        tier: editing.tier,
        last_practiced_date: editing.last_practiced_date || formatDateInput(),
        next_revision_date: editing.next_revision_date,
        evidence_notes: editing.evidence_notes,
      },
      editNote || undefined
    );
    setEditNote("");
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={LEARN_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Skill Matrix</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            0–5 manual proficiency scale · Skills are never auto-upgraded from video completion
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Skill
        </Button>
      </div>

      {/* Tier Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {["All", ...SKILL_TIERS].map((t) => {
          const count =
            t === "All" ? state.skills.length : state.skills.filter((s) => s.tier === t).length;
          return (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                tierFilter === t
                  ? "bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--border-strong)]"
                  : "bg-transparent text-[var(--fg-muted)] border-[var(--border-color)] hover:text-[var(--fg)]"
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {/* Skill Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map((s) => {
          const pct = Math.min(100, Math.round((s.proficiency / 5) * 100));
          const targetPct = Math.min(100, Math.round((s.target_level / 5) * 100));
          return (
            <Card key={s.id} className="p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{s.name}</div>
                    <div className="text-[11px] text-[var(--fg-subtle)]">
                      {s.category} · {s.tier}
                    </div>
                  </div>
                  <Badge
                    variant={
                      s.status === "Proficient"
                        ? "green"
                        : s.status === "Practicing"
                        ? "blue"
                        : s.status === "Learning"
                        ? "amber"
                        : "default"
                    }
                  >
                    {s.status}
                  </Badge>
                </div>

                {/* Bar with target marker */}
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[var(--fg-muted)]">Proficiency</span>
                    <span className="font-mono font-medium">
                      {s.proficiency} / 5 <span className="text-[var(--fg-subtle)]">(target {s.target_level})</span>
                    </span>
                  </div>
                  <div className="relative h-2 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                    <div
                      title={`Target: ${s.target_level}`}
                      className="absolute top-0 bottom-0 w-0.5 bg-emerald-400"
                      style={{ left: `${targetPct}%` }}
                    />
                  </div>
                </div>

                {s.evidence_notes && (
                  <p className="text-[11px] text-[var(--fg-muted)] mt-2.5 line-clamp-2">
                    {s.evidence_notes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                <div className="text-[10px] text-[var(--fg-subtle)]">
                  Practiced: {formatShortDate(s.last_practiced_date)}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(s);
                      setEditNote("");
                    }}
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteSkill(s.id)}
                    aria-label="Delete skill"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Progress History Log */}
      <Card>
        <CardHeader>
          <CardTitle>Evidence & Upgrade Log</CardTitle>
          <CardDescription>Manual level changes recorded with notes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {state.skillProgress.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)]">No level changes recorded yet.</p>
          ) : (
            state.skillProgress.slice(0, 8).map((sp) => {
              const sk = state.skills.find((s) => s.id === sp.skill_id);
              return (
                <div
                  key={sp.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-medium">{sk?.name ?? "Skill"}</span>
                    <span className="text-[var(--fg-muted)]">
                      {" "}· {sp.previous_level} → {sp.new_level}
                    </span>
                    {sp.note && <span className="text-[var(--fg-subtle)]"> — {sp.note}</span>}
                  </div>
                  <span className="text-[10px] font-mono text-[var(--fg-subtle)]">
                    {formatShortDate(sp.recorded_date)}
                  </span>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent
          title={`Update Skill: ${editing?.name ?? ""}`}
          description="Record real project/practice evidence before increasing your level."
        >
          {editing && (
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Current Level (0–5)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="5"
                    value={editing.proficiency}
                    onChange={(e) =>
                      setEditing({ ...editing, proficiency: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Target Level (0–5)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="5"
                    value={editing.target_level}
                    onChange={(e) =>
                      setEditing({ ...editing, target_level: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as SkillStatus })
                    }
                  >
                    {SKILL_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Tier</Label>
                  <Select
                    value={editing.tier}
                    onChange={(e) =>
                      setEditing({ ...editing, tier: e.target.value as SkillTier })
                    }
                  >
                    {SKILL_TIERS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Last Practiced</Label>
                  <Input
                    type="date"
                    value={editing.last_practiced_date ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, last_practiced_date: e.target.value || null })
                    }
                  />
                </div>
                <div>
                  <Label>Next Revision</Label>
                  <Input
                    type="date"
                    value={editing.next_revision_date ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, next_revision_date: e.target.value || null })
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Evidence Notes</Label>
                <Textarea
                  value={editing.evidence_notes}
                  onChange={(e) =>
                    setEditing({ ...editing, evidence_notes: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Reason for Change (logged in history)</Label>
                <Input
                  placeholder="e.g., Built HMAC verification test in Integration Hub"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Add Skill">
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <Label>Skill Name</Label>
              <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Redis" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Input value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div>
                <Label>Tier</Label>
                <Select value={tier} onChange={(e) => setTier(e.target.value as SkillTier)}>
                  {SKILL_TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Current Level (0–5)</Label>
                <Input type="number" step="0.5" min="0" max="5" value={prof} onChange={(e) => setProf(e.target.value)} />
              </div>
              <div>
                <Label>Target Level (0–5)</Label>
                <Input type="number" step="0.5" min="0" max="5" value={target} onChange={(e) => setTarget(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Evidence Notes</Label>
              <Textarea value={evidence} onChange={(e) => setEvidence(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Add Skill</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
