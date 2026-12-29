"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  Briefcase,
  FolderGit2,
  ClipboardCheck,
  FileText,
  Settings,
  Plus,
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  X,
  Database,
  HardDrive,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCareer } from "@/components/career-provider";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/command-palette";
import { QuickAddModal } from "@/components/quick-add-modal";

export const CORE_NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    match: (p: string) => p === "/",
  },
  {
    href: "/learning",
    label: "Learn",
    icon: BookOpen,
    match: (p: string) => p.startsWith("/learning") || p.startsWith("/skills"),
  },
  {
    href: "/applications",
    label: "Jobs",
    icon: Briefcase,
    match: (p: string) =>
      p.startsWith("/applications") ||
      p.startsWith("/discover") ||
      p.startsWith("/interviews"),
  },
  {
    href: "/projects",
    label: "Projects",
    icon: FolderGit2,
    match: (p: string) => p.startsWith("/projects") || p.startsWith("/roadmap"),
  },
];

export const MORE_NAV_ITEMS = [
  { href: "/reviews", label: "Reviews", icon: ClipboardCheck },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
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
  const [moreOpen, setMoreOpen] = useState(false);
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

  const isMoreActive = MORE_NAV_ITEMS.some((item) => pathname.startsWith(item.href));

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--fg)]">
      {/* Desktop Sidebar — 4 Core + More */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 border-r border-[var(--border-color)] bg-[var(--surface)] transition-[width] duration-200 sticky top-0 h-screen",
          collapsed ? "w-[60px]" : "w-[220px]"
        )}
      >
        <div className="h-14 px-3 flex items-center justify-between border-b border-[var(--border-color)]">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <div className="h-6 w-6 bg-[var(--accent)] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                CC
              </div>
              <span className="text-xs font-semibold tracking-tight truncate">
                Career OS
              </span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 text-[var(--fg-subtle)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] cursor-pointer mx-auto"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-2.5 space-y-1">
          {CORE_NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2.5 text-xs font-medium transition-colors border",
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--border-strong)]"
                    : "text-[var(--fg-muted)] border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)]/60",
                  collapsed && "justify-center px-0"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[var(--accent)]" : "")} />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Compact More Footer */}
        <div className="p-2.5 border-t border-[var(--border-color)] space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-wider text-[var(--fg-subtle)]">
              More
            </div>
          )}
          {MORE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium transition-colors border",
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--border-strong)]"
                    : "text-[var(--fg-muted)] border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)]/60",
                  collapsed && "justify-center px-0"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}

          {!collapsed && (
            <div className="mt-2 pt-2 border-t border-[var(--border-color)] px-2.5 flex items-center gap-1.5 text-[10px] text-[var(--fg-subtle)]">
              {mode === "supabase" ? (
                <>
                  <Database className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span>Supabase synced</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-3 w-3 text-amber-400 shrink-0" />
                  <span>Local mode</span>
                </>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile "More" Drawer (Reviews, Documents, Settings) */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex items-end">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMoreOpen(false)}
          />
          <div className="relative z-10 w-full bg-[var(--surface)] border-t border-[var(--border-strong)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-color)]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                More
              </span>
              <button
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[var(--fg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {MORE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 min-h-[44px] text-sm font-medium border",
                    active
                      ? "bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--border-strong)]"
                      : "text-[var(--fg-muted)] border-transparent"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
            <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between px-3 text-xs text-[var(--fg-subtle)]">
              <span className="inline-flex items-center gap-1.5">
                {mode === "supabase" ? (
                  <>
                    <Database className="h-3.5 w-3.5 text-emerald-400" />
                    Supabase synced
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3.5 w-3.5 text-amber-400" />
                    Local mode
                  </>
                )}
              </span>
              <button
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)] min-h-[44px]"
              >
                {state.settings.theme === "light" ? (
                  <>
                    <Moon className="h-3.5 w-3.5" /> Dark
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" /> Light
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Minimal Top Bar */}
        <header className="h-14 px-5 md:px-6 border-b border-[var(--border-color)] bg-[var(--surface)]/85 backdrop-blur sticky top-0 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="md:hidden flex items-center gap-2 shrink-0">
              <div className="h-6 w-6 bg-[var(--accent)] text-white flex items-center justify-center text-[10px] font-bold">
                CC
              </div>
              <span className="text-xs font-semibold">Career OS</span>
            </Link>

            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2 h-8 px-3 border border-[var(--border-color)] bg-[var(--bg)] text-xs text-[var(--fg-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--fg-muted)] cursor-pointer w-60 justify-between"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span>Search...</span>
              </span>
              <kbd className="border border-[var(--border-color)] px-1 text-[10px] font-mono">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="sm:hidden flex items-center justify-center min-h-[40px] min-w-[40px] text-[var(--fg-muted)]"
            >
              <Search className="h-4 w-4" />
            </button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="hidden sm:inline-flex"
            >
              {state.settings.theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
            <Button variant="primary" size="sm" onClick={openQuickAdd} className="min-h-[36px]">
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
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
            <span>Offline. Changes are saved locally until you reconnect.</span>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-5 md:p-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-8 max-w-[1280px] w-full mx-auto">
          {!hydrated ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-8 w-56 bg-[var(--surface-elevated)]" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-24 bg-[var(--surface)] border border-[var(--border-color)]"
                  />
                ))}
              </div>
              <div className="h-64 bg-[var(--surface)] border border-[var(--border-color)]" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation — Exact 4 Core + More (iOS Safe-Area & 44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-color)] bg-[var(--surface)]/95 backdrop-blur px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] no-print"
      >
        <div className="grid grid-cols-5 gap-1">
          {CORE_NAV_ITEMS.map(({ href, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors",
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
            onClick={() => setMoreOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium cursor-pointer",
              isMoreActive || moreOpen ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
            )}
          >
            <MoreHorizontal className="h-4.5 w-4.5 mb-0.5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      <CommandPalette />
      {hydrated && <QuickAddModal />}
    </div>
  );
}
