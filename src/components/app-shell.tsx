"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Database,
  HardDrive,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCareer } from "@/components/career-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CommandPalette } from "@/components/command-palette";
import { QuickAddModal } from "@/components/quick-add-modal";

export const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/learning", label: "My Learning", icon: BookOpen },
  { href: "/skills", label: "Skill Matrix", icon: Sliders },
  { href: "/applications", label: "Job Applications", icon: Briefcase },
  { href: "/discover", label: "Job Discovery", icon: Compass },
  { href: "/interviews", label: "Interviews", icon: Mic },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/roadmap", label: "Career Roadmap", icon: Map },
  { href: "/reviews", label: "Reviews", icon: ClipboardCheck },
  { href: "/documents", label: "Documents", icon: FileText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    state,
    mode,
    setCommandOpen,
    setQuickAddOpen,
    setQuickAddTab,
    toggleTheme,
    hydrated,
  } = useCareer();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () => setIsOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const openQuickAdd = () => {
    setQuickAddTab("task");
    setQuickAddOpen(true);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--fg)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 border-r border-[var(--border-color)] bg-[var(--surface)] transition-[width] duration-200 sticky top-0 h-screen",
          collapsed ? "w-[60px]" : "w-[232px]"
        )}
      >
        <div className="h-13 px-3 flex items-center justify-between border-b border-[var(--border-color)]">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2 min-w-0">
              <div className="h-6 w-6 rounded bg-[var(--accent)] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                CC
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold tracking-tight truncate">
                  Career Command
                </div>
                <div className="text-[10px] text-[var(--fg-subtle)] truncate">
                  2027 Operating System
                </div>
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-md text-[var(--fg-subtle)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] cursor-pointer mx-auto"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                    : "text-[var(--fg-muted)] border border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)]/60",
                  collapsed && "justify-center px-0"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[var(--accent)]" : "")} />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-2 border-t border-[var(--border-color)] space-y-1">
          <Link
            href="/settings"
            title={collapsed ? "Settings" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors",
              pathname.startsWith("/settings")
                ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                : "text-[var(--fg-muted)] border border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)]/60",
              collapsed && "justify-center px-0"
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Settings</span>}
          </Link>

          {!collapsed && (
            <div className="px-2.5 py-2 rounded-md bg-[var(--bg)] border border-[var(--border-color)]">
              <div className="flex items-center gap-1.5 text-[10px] font-medium">
                {mode === "supabase" ? (
                  <>
                    <Database className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Supabase Connected</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3 text-amber-400" />
                    <span className="text-amber-400">Local Fallback Mode</span>
                  </>
                )}
              </div>
              <p className="text-[10px] text-[var(--fg-subtle)] mt-0.5 leading-snug">
                {mode === "supabase"
                  ? "Synced with Postgres & RLS."
                  : "Saved in browser. Add Supabase keys in Settings to sync."}
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[250px] bg-[var(--surface)] border-r border-[var(--border-color)] flex flex-col h-full">
            <div className="h-13 px-3 flex items-center justify-between border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded bg-[var(--accent)] text-white flex items-center justify-center text-[11px] font-bold">
                  CC
                </div>
                <span className="text-xs font-semibold">Career Command 2027</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-[var(--fg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2.5 text-xs font-medium",
                      active
                        ? "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]"
                        : "text-[var(--fg-muted)]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </Link>
                );
              })}
              <Link
                href="/settings"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2.5 text-xs font-medium text-[var(--fg-muted)]"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-13 px-4 border-b border-[var(--border-color)] bg-[var(--surface)]/80 backdrop-blur sticky top-0 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-1.5 rounded-md text-[var(--fg-muted)] hover:bg-[var(--surface-elevated)]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 h-8 px-2.5 rounded-md border border-[var(--border-color)] bg-[var(--bg)] text-xs text-[var(--fg-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--fg-muted)] cursor-pointer w-44 sm:w-64 justify-between"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search or jump...</span>
              </span>
              <kbd className="hidden sm:inline-block rounded border border-[var(--border-color)] px-1 text-[10px] font-mono">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {mode === "local" && (
              <Badge variant="amber" className="hidden sm:inline-flex">
                Local Mode
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title="Toggle dark/light theme"
            >
              {state.settings.theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
            <Button variant="primary" size="sm" onClick={openQuickAdd}>
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick Add</span>
            </Button>
          </div>
        </header>

        {/* Offline Banner */}
        {isOffline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-300"
          >
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>You&apos;re offline. Changes are saved locally in your browser until you reconnect.</span>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-6 max-w-[1440px] w-full mx-auto">
          {!hydrated ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-8 w-56 rounded bg-[var(--surface-elevated)]" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 rounded-lg bg-[var(--surface)] border border-[var(--border-color)]" />
                ))}
              </div>
              <div className="h-64 rounded-lg bg-[var(--surface)] border border-[var(--border-color)]" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation (iOS Safe-Area & 44px touch targets) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-color)] bg-[var(--surface)]/95 backdrop-blur px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] no-print"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { href: "/", label: "Home", icon: LayoutDashboard },
            { href: "/learning", label: "Learn", icon: BookOpen },
            { href: "/skills", label: "Skills", icon: Sliders },
            { href: "/applications", label: "Jobs", icon: Briefcase },
          ].map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center min-h-[44px] rounded-md text-[10px] font-medium transition-colors",
                  active ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                )}
              >
                <Icon className="h-4.5 w-4.5 mb-0.5" />
                <span>{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center min-h-[44px] rounded-md text-[10px] font-medium text-[var(--fg-muted)] cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5 mb-0.5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      <CommandPalette />
      {hydrated && <QuickAddModal />}
    </div>
  );
}
