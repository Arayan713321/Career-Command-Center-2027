"use client";

import React, { useMemo, useState } from "react";
import { Plus, BookmarkPlus, Check, ExternalLink, Trash2, Info } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { JOBS_TABS, SectionTabs } from "@/components/section-tabs";
import { RolesUnlockedPanel } from "@/components/roles-unlocked-panel";
import { DISCOVERY_PRESET_FILTERS } from "@/lib/types";
import { formatDateInput, formatShortDate } from "@/lib/utils";

export default function DiscoverPage() {
  const { state, addDiscovery, deleteDiscovery, saveDiscoveryToApplication } = useCareer();
  const [preset, setPreset] = useState<string>("All");
  const [createOpen, setCreateOpen] = useState(false);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("Hyderabad");
  const [workModel, setWorkModel] = useState<"Remote" | "Hybrid" | "Onsite">("Remote");
  const [salary, setSalary] = useState("₹6–8 LPA");
  const [source, setSource] = useState("LinkedIn (Manual)");
  const [url, setUrl] = useState("");
  const [skills, setSkills] = useState("SQL, REST APIs, Webhooks");
  const [fit, setFit] = useState("80");
  const [desc, setDesc] = useState("");

  const filtered = useMemo(() => {
    if (preset === "All") return state.discoveries;
    const q = preset.toLowerCase();
    return state.discoveries.filter((d) =>
      `${d.company} ${d.role} ${d.location} ${d.description} ${d.required_skills.join(" ")}`
        .toLowerCase()
        .includes(q.split(" ")[0])
    );
  }, [state.discoveries, preset]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addDiscovery({
      company: company.trim(),
      role: role.trim(),
      location: location.trim(),
      work_model: workModel,
      salary_range: salary.trim(),
      url: url.trim(),
      source: source.trim() || "Manual",
      posted_date: formatDateInput(),
      last_verified_date: formatDateInput(),
      description: desc.trim(),
      required_skills: skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      fit_score: Math.min(100, Math.max(0, Number(fit) || 75)),
      saved_to_applications: false,
    });
    setCompany("");
    setRole("");
    setUrl("");
    setDesc("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionTabs items={JOBS_TABS} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Job Discovery</h1>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Manual job entry + authorized API adapter layer (zero unauthorized scraping)
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Discovered Job
        </Button>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/25 bg-blue-500/8 px-3.5 py-2.5 text-xs text-[var(--fg-muted)]">
        <Info className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-[var(--fg)]">Authorized Adapter Layer:</strong> Add jobs manually or
          connect official API keys (<code className="font-mono text-[11px]">ADZUNA_APP_ID</code> /{" "}
          <code className="font-mono text-[11px]">JSEARCH_API_KEY</code>) in{" "}
          <code className="font-mono text-[11px]">.env.local</code>. No scraping against platform ToS.
        </div>
      </div>

      {/* Roles Unlocked Gate */}
      <RolesUnlockedPanel />

      {/* Preset Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {DISCOVERY_PRESET_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setPreset(f)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
              preset === f
                ? "bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--border-strong)]"
                : "text-[var(--fg-muted)] border-[var(--border-color)] hover:text-[var(--fg)]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.length === 0 ? (
          <Card className="p-8 text-center lg:col-span-2">
            <p className="text-xs text-[var(--fg-subtle)]">
              No discovered roles match &quot;{preset}&quot;. Try another filter or add a role manually.
            </p>
          </Card>
        ) : (
          filtered.map((d) => (
            <Card key={d.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{d.role}</div>
                    <div className="text-xs text-[var(--fg-muted)]">
                      {d.company} · {d.location} ({d.work_model})
                    </div>
                  </div>
                  <Badge variant={d.fit_score >= 80 ? "green" : "blue"}>
                    Fit {d.fit_score}
                  </Badge>
                </div>

                {d.description && (
                  <p className="text-xs text-[var(--fg-muted)] line-clamp-2">{d.description}</p>
                )}

                <div className="flex flex-wrap gap-1">
                  {d.required_skills.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>

                <div className="text-[10px] text-[var(--fg-subtle)] flex flex-wrap gap-x-3 gap-y-1">
                  <span>Source: {d.source}</span>
                  <span>Salary: {d.salary_range || "—"}</span>
                  <span>Posted: {formatShortDate(d.posted_date)}</span>
                  <span>Verified: {formatShortDate(d.last_verified_date)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                <div className="flex items-center gap-1">
                  {d.url && (
                    <a href={d.url} target="_blank" rel="noreferrer">
                      <Button variant="ghost" size="sm">
                        Listing <ExternalLink className="h-3 w-3" />
                      </Button>
                    </a>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteDiscovery(d.id)}
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </Button>
                </div>
                <Button
                  size="sm"
                  variant={d.saved_to_applications ? "outline" : "primary"}
                  disabled={d.saved_to_applications}
                  onClick={() => saveDiscoveryToApplication(d.id)}
                >
                  {d.saved_to_applications ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Saved
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" /> Save to Applications
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent title="Add Discovered Job">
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
                <Label>Fit Score (0–100)</Label>
                <Input type="number" min={0} max={100} value={fit} onChange={(e) => setFit(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Salary Range</Label>
                <Input value={salary} onChange={(e) => setSalary(e.target.value)} />
              </div>
              <div>
                <Label>Source</Label>
                <Input value={source} onChange={(e) => setSource(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Posting URL</Label>
              <Input placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
            </div>
            <div>
              <Label>Required Skills (comma separated)</Label>
              <Input value={skills} onChange={(e) => setSkills(e.target.value)} />
            </div>
            <div>
              <Label>Notes / Summary</Label>
              <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Job</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
