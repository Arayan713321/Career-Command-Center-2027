"use client";

import React from "react";
import Link from "next/link";
import { Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { BADGE_DEFS, ROLE_TIERS } from "@/lib/progression";

export function RolesUnlockedPanel() {
  const { state } = useCareer();
  const earnedSlugs = new Set((state.earnedBadges ?? []).map((b) => b.badge_slug));
  const earnedCount = earnedSlugs.size;
  const hubShipped = state.projects.some((p) => p.is_primary && p.status === "Shipped");

  return (
    <div className="border border-[var(--border-color)] bg-[var(--surface)] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Roles Unlocked · {earnedCount} / {BADGE_DEFS.length} Badges Earned
          </h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Pass quizzes in Learn to unlock higher-paying role tiers.
          </p>
        </div>
        <Link
          href="/learning"
          className="text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1"
        >
          Earn badges <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {ROLE_TIERS.map((tier) => {
          const missingBadges = tier.requiredBadgeSlugs.filter((s) => !earnedSlugs.has(s));
          const needsMoreCount = earnedCount < tier.requiredBadgeCount;
          const needsHub = Boolean(tier.requireHubShipped && !hubShipped);
          const unlocked = missingBadges.length === 0 && !needsMoreCount && !needsHub;

          const missingLabels = missingBadges.map(
            (slug) => BADGE_DEFS.find((b) => b.slug === slug)?.shortLabel ?? slug
          );
          if (needsHub) missingLabels.push("Integration Hub Shipped");

          return (
            <div
              key={tier.id}
              className={`border p-4 space-y-2.5 ${
                unlocked
                  ? "border-emerald-500/40 bg-emerald-500/6"
                  : "border-[var(--border-color)] bg-[var(--bg)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--fg)]">{tier.label}</span>
                <span className="text-[11px] font-mono text-[var(--fg-subtle)]">
                  {tier.compRange}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                {unlocked ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Ready to apply</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 text-[var(--fg-subtle)]" />
                    <span className="text-[var(--fg-subtle)]">
                      Unlocks with:{" "}
                      {missingLabels.length
                        ? missingLabels.join(", ")
                        : `${tier.requiredBadgeCount} badges`}
                    </span>
                  </>
                )}
              </div>

              <ul className="space-y-1 text-xs text-[var(--fg-muted)] pt-1">
                {tier.roles.map((r) => (
                  <li key={r}>· {r}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
