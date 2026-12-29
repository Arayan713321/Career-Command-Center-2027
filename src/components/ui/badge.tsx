import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "blue" | "green" | "amber" | "red" | "purple" | "outline";
}) {
  const styles: Record<string, string> = {
    default: "bg-[var(--surface-elevated)] text-[var(--fg-muted)] border-[var(--border-color)]",
    blue: "bg-blue-500/12 text-blue-400 border-blue-500/25",
    green: "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
    amber: "bg-amber-500/12 text-amber-400 border-amber-500/25",
    red: "bg-red-500/12 text-red-400 border-red-500/25",
    purple: "bg-violet-500/12 text-violet-400 border-violet-500/25",
    outline: "bg-transparent text-[var(--fg-muted)] border-[var(--border-strong)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium leading-tight tracking-wide",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
