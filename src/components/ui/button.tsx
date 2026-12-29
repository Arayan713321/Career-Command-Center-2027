import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<string, string> = {
      default:
        "bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-color)] hover:border-[var(--border-strong)] hover:bg-[var(--border-color)]/60",
      primary:
        "bg-[var(--accent)] text-white border border-transparent hover:brightness-110",
      secondary:
        "bg-[var(--fg)] text-[var(--bg)] border border-transparent hover:opacity-90",
      outline:
        "bg-transparent text-[var(--fg)] border border-[var(--border-color)] hover:bg-[var(--surface-elevated)]",
      ghost:
        "bg-transparent text-[var(--fg-muted)] border border-transparent hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)]",
      danger:
        "bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25",
    };

    const sizes: Record<string, string> = {
      sm: "h-7 px-2.5 text-xs rounded-md gap-1.5",
      md: "h-8.5 px-3 text-xs font-medium rounded-md gap-1.5",
      lg: "h-10 px-4 text-sm font-medium rounded-md gap-2",
      icon: "h-8 w-8 rounded-md p-0",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
