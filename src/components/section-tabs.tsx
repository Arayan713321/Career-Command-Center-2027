"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface SectionTabItem {
  href: string;
  label: string;
}

export function SectionTabs({ items }: { items: SectionTabItem[] }) {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-1 border-b border-[var(--border-color)] overflow-x-auto no-print">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "px-3.5 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 -mb-px transition-colors",
              active
                ? "border-[var(--accent)] text-[var(--fg)]"
                : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export const LEARN_TABS: SectionTabItem[] = [
  { href: "/learning", label: "My Learning" },
  { href: "/skills", label: "Skill Matrix" },
];

export const JOBS_TABS: SectionTabItem[] = [
  { href: "/applications", label: "Applications" },
  { href: "/discover", label: "Discovery" },
  { href: "/interviews", label: "Interviews" },
];

export const PROJECTS_TABS: SectionTabItem[] = [
  { href: "/projects", label: "Projects" },
  { href: "/roadmap", label: "Roadmap" },
];

export const MORE_TABS: SectionTabItem[] = [
  { href: "/reviews", label: "Reviews" },
  { href: "/documents", label: "Documents" },
  { href: "/settings", label: "Settings" },
];
