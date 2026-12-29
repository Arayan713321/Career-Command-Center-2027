"use client";

import React, { useState } from "react";
import { Download, RotateCcw, Database, HardDrive, ExternalLink } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function SettingsPage() {
  const {
    state,
    mode,
    supabaseReady,
    updateProfile,
    updateSettings,
    toggleTheme,
    exportFullJson,
    resetDemoData,
  } = useCareer();

  const [resetOpen, setResetOpen] = useState(false);

  const [primaryTarget, setPrimaryTarget] = useState(state.profile.primary_target);
  const [secondaryTarget, setSecondaryTarget] = useState(state.profile.secondary_target);
  const [targetComp, setTargetComp] = useState(state.profile.target_comp);
  const [notice, setNotice] = useState(String(state.profile.notice_period_days));
  const [dailyGoal, setDailyGoal] = useState(String(state.settings.daily_study_goal_mins));
  const [sprintStart, setSprintStart] = useState(
    state.settings.sprint_start_date || "2026-12-31"
  );

  const saveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      primary_target: primaryTarget.trim(),
      secondary_target: secondaryTarget.trim(),
      target_comp: targetComp.trim(),
      notice_period_days: Number(notice) || 15,
    });
    updateSettings({
      daily_study_goal_mins: Math.max(15, Number(dailyGoal) || 60),
      sprint_start_date: sprintStart || "2026-12-31",
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings & Profile</h1>
        <p className="text-xs text-[var(--fg-muted)] mt-0.5">
          Profile, career targets, appearance, data backup, and Supabase connection status
        </p>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              {mode === "supabase" ? (
                <Database className="h-4 w-4 text-emerald-400" />
              ) : (
                <HardDrive className="h-4 w-4 text-amber-400" />
              )}
              Backend Connection Status
            </CardTitle>
            <CardDescription>
              {mode === "supabase"
                ? "Live Supabase PostgreSQL & Auth active with Row Level Security."
                : "Running in Local Fallback Mode (browser localStorage) because Supabase env vars are not set."}
            </CardDescription>
          </div>
          <Badge variant={mode === "supabase" ? "green" : "amber"}>
            {mode === "supabase" ? "Live" : "Local Fallback"}
          </Badge>
        </CardHeader>
        <CardContent className="text-xs text-[var(--fg-muted)] space-y-2">
          <p>
            Required env vars in <code className="font-mono">.env.local</code> (never commit secrets):
          </p>
          <pre className="rounded-md border border-[var(--border-color)] bg-[var(--bg)] p-3 text-[11px] font-mono overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
# Optional legacy alias: NEXT_PUBLIC_SUPABASE_ANON_KEY=...`}
          </pre>
          <p className="text-[11px] text-[var(--fg-subtle)]">
            Supabase client detected: {supabaseReady ? "Yes" : "No"} · Schema migration located at{" "}
            <code className="font-mono">supabase/migrations/0001_initial_schema.sql</code>.
          </p>
        </CardContent>
      </Card>

      {/* Profile Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{state.profile.full_name} ({state.profile.display_name})</CardTitle>
          <CardDescription>
            {state.profile.education} · Final CGPA: {state.profile.cgpa}/10 ·{" "}
            {state.profile.current_role} at {state.profile.current_company}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <a href={state.profile.portfolio_url} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">Portfolio <ExternalLink className="h-3 w-3" /></Button>
            </a>
            <a href={state.profile.github_url} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">GitHub <ExternalLink className="h-3 w-3" /></Button>
            </a>
            <a href={state.profile.linkedin_url} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">LinkedIn <ExternalLink className="h-3 w-3" /></Button>
            </a>
          </div>
          <div className="text-[11px] text-[var(--fg-muted)]">
            <strong>Long-term targets (not immediate):</strong>{" "}
            {state.profile.long_term_targets.join(" · ")}
          </div>
          <div className="text-[11px] text-[var(--fg-muted)]">
            <strong>Prior experience:</strong>{" "}
            {state.profile.prior_experience.map((e) => `${e.company} (${e.role})`).join(" · ")}
          </div>
        </CardContent>
      </Card>

      {/* Editable Targets */}
      <Card>
        <CardHeader>
          <CardTitle>Career Targets & Preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveTargets} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Primary Target</Label>
                <Input value={primaryTarget} onChange={(e) => setPrimaryTarget(e.target.value)} />
              </div>
              <div>
                <Label>Secondary Target</Label>
                <Input value={secondaryTarget} onChange={(e) => setSecondaryTarget(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <Label>Target Compensation</Label>
                <Input value={targetComp} onChange={(e) => setTargetComp(e.target.value)} />
              </div>
              <div>
                <Label>Notice Period (days)</Label>
                <Input type="number" min={0} value={notice} onChange={(e) => setNotice(e.target.value)} />
              </div>
              <div>
                <Label>Daily Study Goal (mins)</Label>
                <Input type="number" min={15} value={dailyGoal} onChange={(e) => setDailyGoal(e.target.value)} />
              </div>
              <div>
                <Label>Sprint Kickoff Date</Label>
                <Input type="date" value={sprintStart} onChange={(e) => setSprintStart(e.target.value)} />
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                Switch to {state.settings.theme === "light" ? "Dark" : "Light"} Mode
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Targets
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export & Reset</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportFullJson}>
            <Download className="h-3.5 w-3.5" /> Export Full JSON Backup
          </Button>
          <Button variant="danger" size="sm" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset to Initial Seed Data
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset workspace data?"
        description="This replaces your local data with the initial seed state for Arayan Kumar Shaw."
        confirmLabel="Reset Data"
        onConfirm={resetDemoData}
      />
    </div>
  );
}
