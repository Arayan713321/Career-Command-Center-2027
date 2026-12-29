"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROJECTS_TABS, SectionTabs } from "@/components/section-tabs";

export default function RoadmapPage() {
  const { state, toggleRoadmapMilestone, addRoadmapMilestone } = useCareer();
  const [inputs, setInputs] = useState<Record<string, string>>({});

  const totalMilestones = state.roadmap.reduce((acc, p) => acc + p.milestones.length, 0);
  const doneMilestones = state.roadmap.reduce(
    (acc, p) => acc + p.milestones.filter((m) => m.completed).length,
    0
  );
  const overallPct = totalMilestones ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

  const handleAdd = (phaseId: string) => {
    const title = (inputs[phaseId] || "").trim();
    if (!title) return;
    addRoadmapMilestone(phaseId, title, "Custom");
    setInputs((prev) => ({ ...prev, [phaseId]: "" }));
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={PROJECTS_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Career Roadmap 2027</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Editable execution plan · Milestones are never auto-completed
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-[var(--border-color)] bg-[var(--surface)] px-3 py-2 text-xs">
          <span className="text-[var(--fg-muted)]">Overall progress</span>
          <span className="font-mono font-semibold text-[var(--accent)]">
            {doneMilestones}/{totalMilestones} ({overallPct}%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {state.roadmap.map((phase) => {
          const done = phase.milestones.filter((m) => m.completed).length;
          const pct = phase.milestones.length
            ? Math.round((done / phase.milestones.length) * 100)
            : 0;
          return (
            <Card key={phase.id} className="flex flex-col">
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="blue">{phase.period_label}</Badge>
                    <CardTitle>{phase.title}</CardTitle>
                  </div>
                  <CardDescription className="mt-1">{phase.focus_summary}</CardDescription>
                </div>
                <span className="text-[11px] font-mono text-[var(--fg-muted)] shrink-0">
                  {pct}%
                </span>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <div className="h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="space-y-1.5">
                  {phase.milestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => toggleRoadmapMilestone(phase.id, m.id)}
                      className="w-full flex items-center justify-between gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg)] px-3 py-2 text-left hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {m.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-[var(--fg-subtle)] shrink-0" />
                        )}
                        <span
                          className={`text-xs ${
                            m.completed ? "line-through text-[var(--fg-subtle)]" : "text-[var(--fg)]"
                          }`}
                        >
                          {m.title}
                        </span>
                      </div>
                      <Badge>{m.category}</Badge>
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5 pt-1">
                  <Input
                    placeholder="Add custom milestone..."
                    value={inputs[phase.id] ?? ""}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [phase.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAdd(phase.id);
                      }
                    }}
                  />
                  <Button variant="outline" size="sm" onClick={() => handleAdd(phase.id)}>
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
