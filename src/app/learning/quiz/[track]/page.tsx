"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useCareer } from "@/components/career-provider";
import { Button } from "@/components/ui/button";
import { BADGE_DEFS, PASS_THRESHOLD, QUIZ_TRACKS } from "@/lib/progression";

export default function QuizPage() {
  const params = useParams<{ track: string }>();
  const trackSlug = params?.track ?? "sql";
  const track = QUIZ_TRACKS.find((t) => t.slug === trackSlug) ?? QUIZ_TRACKS[0];

  const { state, recordQuizAttempt } = useCareer();
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  const bestAttempt = (state.quizAttempts ?? [])
    .filter((a) => a.track_slug === track.slug)
    .sort((a, b) => b.score_pct - a.score_pct)[0];

  const question = track.questions[currentIdx];

  const handleSelectOption = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
  };

  const handleNext = () => {
    if (selected === null) return;
    const nextAnswers = [...answers, selected];
    setAnswers(nextAnswers);
    setSelected(null);

    if (currentIdx + 1 >= track.questions.length) {
      const correctCount = nextAnswers.filter(
        (ans, i) => ans === track.questions[i].correctIndex
      ).length;
      const scorePct = Math.round((correctCount / track.questions.length) * 100);
      const passed = scorePct >= PASS_THRESHOLD;
      const weakTopics = track.questions
        .filter((q, i) => nextAnswers[i] !== q.correctIndex)
        .map((q) => q.topic);

      const awarded = recordQuizAttempt({
        track_slug: track.slug,
        score_pct: scorePct,
        passed,
        weak_topics: weakTopics,
        answers_json: nextAnswers,
      });
      setNewlyUnlocked(awarded);
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handleRestart = () => {
    setStarted(true);
    setCurrentIdx(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
    setNewlyUnlocked([]);
  };

  const scorePct = finished
    ? Math.round(
        (answers.filter((a, i) => a === track.questions[i].correctIndex).length /
          track.questions.length) *
          100
      )
    : 0;
  const passed = scorePct >= PASS_THRESHOLD;
  const weakTopics = finished
    ? track.questions
        .filter((q, i) => answers[i] !== q.correctIndex)
        .map((q) => q.topic)
    : [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)] hover:text-[var(--fg)] min-h-[40px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learn
        </Link>
        {bestAttempt && (
          <span
            className={`text-[11px] font-mono ${
              bestAttempt.passed ? "text-emerald-400" : "text-[var(--fg-subtle)]"
            }`}
          >
            Best: {bestAttempt.score_pct}% {bestAttempt.passed ? "· Passed" : ""}
          </span>
        )}
      </div>

      {/* Pre-Quiz Study Card */}
      {!started && !finished && (
        <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-6 space-y-5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Mastery Quiz · Pass {PASS_THRESHOLD}%+
            </div>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">{track.title}</h1>
            <p className="text-xs text-[var(--fg-muted)] mt-1">
              {track.questions.length} practical interview-style questions · ~3 minutes
            </p>
          </div>

          <div className="border border-[var(--border-color)] bg-[var(--bg)] p-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              Where to study first
            </div>
            <a
              href={track.studyUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between text-sm font-medium text-[var(--accent)] hover:underline min-h-[36px]"
            >
              <span>{track.studyTitle}</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
            <div className="pt-2 border-t border-[var(--border-color)] space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">
                Key concepts tested
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[var(--fg-muted)]">
                {track.keyConcepts.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full min-h-[48px] text-sm font-semibold"
            onClick={() => setStarted(true)}
          >
            Start {track.title} Quiz <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Active Question View */}
      {started && !finished && (
        <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-[var(--fg-subtle)]">
            <span className="font-mono">
              Question {currentIdx + 1} / {track.questions.length}
            </span>
            <span>{question.topic}</span>
          </div>

          <div className="h-1 bg-[var(--surface-elevated)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all"
              style={{
                width: `${((currentIdx + (selected !== null ? 1 : 0)) / track.questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="text-base font-medium leading-relaxed text-[var(--fg)]">
            {question.prompt}
          </h2>

          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const isSelected = selected === idx;
              const isCorrect = idx === question.correctIndex;
              let style =
                "border-[var(--border-color)] bg-[var(--bg)] hover:border-[var(--accent)]/60 text-[var(--fg)]";
              if (selected !== null) {
                if (isCorrect) {
                  style = "border-emerald-500/70 bg-emerald-500/12 text-emerald-200";
                } else if (isSelected && !isCorrect) {
                  style = "border-red-500/70 bg-red-500/12 text-red-200";
                } else {
                  style = "border-[var(--border-color)] bg-[var(--bg)] text-[var(--fg-subtle)] opacity-70";
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  disabled={selected !== null}
                  className={`w-full text-left border px-4 py-3.5 text-xs sm:text-sm transition-colors cursor-pointer min-h-[48px] flex items-center justify-between gap-3 ${style}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  )}
                  {selected !== null && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="border border-[var(--border-color)] bg-[var(--surface-elevated)] p-4 text-xs text-[var(--fg-muted)] space-y-1.5 animate-fade-up">
              <div
                className={`font-semibold ${
                  selected === question.correctIndex ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {selected === question.correctIndex ? "Correct!" : "Not quite — key takeaway:"}
              </div>
              <p className="leading-relaxed">{question.explanation}</p>
            </div>
          )}

          {selected !== null && (
            <Button
              variant="primary"
              size="lg"
              className="w-full min-h-[46px]"
              onClick={handleNext}
            >
              {currentIdx + 1 >= track.questions.length ? "See Results" : "Next Question"}{" "}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}

      {/* Results Card */}
      {finished && (
        <div className="border border-[var(--border-strong)] bg-[var(--surface)] p-6 space-y-5 animate-fade-up">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  passed ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {passed ? "Passed · Mastery Proven" : "Keep Practicing"}
              </div>
              <div className="text-4xl font-mono font-semibold mt-1">{scorePct}%</div>
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                Passing threshold is {PASS_THRESHOLD}% ({track.title})
              </p>
            </div>
            {passed ? (
              <CheckCircle2 className="h-10 w-10 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="h-10 w-10 text-amber-400 shrink-0" />
            )}
          </div>

          {newlyUnlocked.length > 0 && (
            <div className="border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Award className="h-4 w-4" /> Badge Unlocked!
              </div>
              {newlyUnlocked.map((slug) => {
                const def = BADGE_DEFS.find((b) => b.slug === slug);
                return (
                  <div key={slug} className="text-sm font-semibold text-[var(--fg)]">
                    {def?.title ?? slug}
                  </div>
                );
              })}
            </div>
          )}

          {weakTopics.length > 0 && (
            <div className="border border-[var(--border-color)] bg-[var(--bg)] p-4 space-y-2">
              <div className="text-xs font-semibold text-[var(--fg)]">Weak topics to revise</div>
              <ul className="space-y-1 text-xs text-[var(--fg-muted)]">
                {weakTopics.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
              <a
                href={track.studyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline pt-1"
              >
                Review {track.studyTitle} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" size="lg" className="flex-1 min-h-[44px]" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4" /> Retake Quiz
            </Button>
            <Link href="/applications" className="flex-1">
              <Button variant="primary" size="lg" className="w-full min-h-[44px]">
                View Unlocked Roles <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
