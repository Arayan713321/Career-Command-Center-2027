"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  LayoutDashboard,
  BookOpen,
  Sliders,
  Briefcase,
  Compass,
  Mic,
  FolderGit2,
  Map,
  ClipboardCheck,
  FileText,
  Settings,
  Plus,
  SunMoon,
  Search,
} from "lucide-react";
import { useCareer } from "@/components/career-provider";

export function CommandPalette() {
  const router = useRouter();
  const {
    state,
    commandOpen,
    setCommandOpen,
    setQuickAddOpen,
    setQuickAddTab,
    toggleTheme,
  } = useCareer();

  if (!commandOpen) return null;

  const go = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  const quickAdd = (tab: "task" | "session" | "application") => {
    setCommandOpen(false);
    setQuickAddTab(tab);
    setQuickAddOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] bg-black/70 backdrop-blur-[2px] px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Menu" className="w-full">
          <div className="flex items-center gap-2 border-b border-[var(--border-color)] px-3">
            <Search className="h-4 w-4 text-[var(--fg-subtle)] shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Jump to module, action, skill, project, or job..."
              className="h-11 w-full bg-transparent text-xs text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
            />
          </div>
          <Command.List className="max-h-[340px] overflow-y-auto p-2 text-xs">
            <Command.Empty className="py-8 text-center text-[var(--fg-subtle)]">
              No matching commands found.
            </Command.Empty>

            <Command.Group heading="Quick Actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-subtle)] [&_[cmdk-group-heading]]:uppercase">
              <Item onSelect={() => quickAdd("task")} icon={Plus}>Add Daily Task</Item>
              <Item onSelect={() => quickAdd("session")} icon={Plus}>Log Learning Session</Item>
              <Item onSelect={() => quickAdd("application")} icon={Plus}>Add Job Application</Item>
              <Item onSelect={() => { setCommandOpen(false); toggleTheme(); }} icon={SunMoon}>Toggle Dark / Light Theme</Item>
            </Command.Group>

            <Command.Group heading="Navigate" className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-subtle)] [&_[cmdk-group-heading]]:uppercase">
              <Item onSelect={() => go("/")} icon={LayoutDashboard}>Overview</Item>
              <Item onSelect={() => go("/learning")} icon={BookOpen}>My Learning</Item>
              <Item onSelect={() => go("/skills")} icon={Sliders}>Skill Matrix</Item>
              <Item onSelect={() => go("/applications")} icon={Briefcase}>Job Applications</Item>
              <Item onSelect={() => go("/discover")} icon={Compass}>Job Discovery</Item>
              <Item onSelect={() => go("/interviews")} icon={Mic}>Interview Tracker</Item>
              <Item onSelect={() => go("/projects")} icon={FolderGit2}>Projects & Portfolio</Item>
              <Item onSelect={() => go("/roadmap")} icon={Map}>Career Roadmap</Item>
              <Item onSelect={() => go("/reviews")} icon={ClipboardCheck}>Weekly & Monthly Reviews</Item>
              <Item onSelect={() => go("/documents")} icon={FileText}>Documents</Item>
              <Item onSelect={() => go("/settings")} icon={Settings}>Settings</Item>
            </Command.Group>

            {state.projects.length > 0 && (
              <Command.Group heading="Projects" className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-subtle)] [&_[cmdk-group-heading]]:uppercase">
                {state.projects.map((p) => (
                  <Item key={p.id} onSelect={() => go("/projects")} icon={FolderGit2}>
                    {p.name}
                  </Item>
                ))}
              </Command.Group>
            )}

            {state.skills.length > 0 && (
              <Command.Group heading="Skills" className="mt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--fg-subtle)] [&_[cmdk-group-heading]]:uppercase">
                {state.skills.slice(0, 10).map((s) => (
                  <Item key={s.id} onSelect={() => go("/skills")} icon={Sliders}>
                    {s.name} ({s.proficiency}/5)
                  </Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function Item({
  children,
  icon: Icon,
  onSelect,
}: {
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[var(--fg-muted)] cursor-pointer aria-selected:bg-[var(--surface-elevated)] aria-selected:text-[var(--fg)]"
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{children}</span>
    </Command.Item>
  );
}
