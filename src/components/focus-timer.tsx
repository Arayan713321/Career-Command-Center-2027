"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, CheckCircle2, X, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCareer } from "@/components/career-provider";
import { formatDateInput } from "@/lib/utils";

interface FocusTimerProps {
  open: boolean;
  onClose: () => void;
  defaultTopic?: string;
  defaultCategory?: string;
  defaultMinutes?: number;
}

export function FocusTimer(props: FocusTimerProps) {
  if (!props.open) return null;
  return (
    <FocusTimerInner
      key={`${props.defaultTopic}-${props.defaultMinutes}`}
      onClose={props.onClose}
      defaultTopic={props.defaultTopic}
      defaultCategory={props.defaultCategory}
      defaultMinutes={props.defaultMinutes}
    />
  );
}

function FocusTimerInner({
  onClose,
  defaultTopic = "60-min focused sprint",
  defaultCategory = "SQL / DBs",
  defaultMinutes = 60,
}: Omit<FocusTimerProps, "open">) {
  const { addSession, state } = useCareer();
  const [totalSeconds, setTotalSeconds] = useState(defaultMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const elapsedSecs = totalSeconds - secondsLeft;
  const elapsedMins = Math.max(1, Math.round(elapsedSecs / 60));
  const pct = totalSeconds > 0 ? Math.min(100, (elapsedSecs / totalSeconds) * 100) : 0;

  const handlePreset = (m: number) => {
    setRunning(false);
    setTotalSeconds(m * 60);
    setSecondsLeft(m * 60);
  };

  const handleCompleteAndLog = () => {
    const track = state.tracks.find((t) => t.name === defaultCategory);
    const nextRev = new Date();
    nextRev.setDate(nextRev.getDate() + 4);
    addSession({
      track_id: track?.id ?? null,
      topic: defaultTopic,
      category: defaultCategory,
      session_date: formatDateInput(),
      resource_title: "Focus Sprint",
      resource_url: "",
      resource_platform: "Focus Timer",
      planned_mins: Math.round(totalSeconds / 60),
      actual_mins: elapsedSecs < 30 ? Math.round(totalSeconds / 60) : elapsedMins,
      notes: "Completed via built-in Focus Timer.",
      concepts_understood: "",
      practice_done: "",
      confidence: 4,
      status: "Completed",
      next_revision_date: formatDateInput(nextRev),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-md border border-[var(--border-strong)] bg-[var(--surface)] p-6 md:p-8 space-y-6 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--accent)]">
              <Timer className="h-3.5 w-3.5" />
              <span>Live Focus Sprint</span>
            </div>
            <h2 className="text-sm font-semibold mt-1 text-[var(--fg)]">{defaultTopic}</h2>
            <p className="text-[11px] text-[var(--fg-subtle)] mt-0.5">{defaultCategory}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close timer"
            className="p-1.5 text-[var(--fg-subtle)] hover:text-[var(--fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="text-center py-4">
          <div className="text-6xl font-mono font-semibold tracking-tight tabular-nums text-[var(--fg)]">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </div>
          <div className="mt-5 h-1.5 bg-[var(--surface-elevated)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[15, 25, 60].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handlePreset(m)}
              className={`min-h-[40px] text-xs font-medium border cursor-pointer transition-colors ${
                totalSeconds === m * 60
                  ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border-color)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="lg"
            className="flex-1 min-h-[44px]"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" /> Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Resume
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="min-h-[44px]"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(totalSeconds);
            }}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <Button
          variant="secondary"
          size="lg"
          className="w-full min-h-[44px]"
          onClick={handleCompleteAndLog}
        >
          <CheckCircle2 className="h-4 w-4" /> Complete &amp; Log Session
        </Button>
      </div>
    </div>
  );
}
