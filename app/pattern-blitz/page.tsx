"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Timer } from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { blitzQuestions, type BlitzQuestion } from "@/lib/blitzQuestions";

type PatternOption = {
  label: string;
  slug: string;
};

const patterns: PatternOption[] = Array.from(
  new Map(
    blitzQuestions.map((question) => [
      question.slug,
      { label: question.correctPattern, slug: question.slug },
    ]),
  ).values(),
);

function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function optionsFor(question: BlitzQuestion) {
  const correct = patterns.find((pattern) => pattern.slug === question.slug);
  const distractors = shuffle(patterns.filter((pattern) => pattern.slug !== question.slug)).slice(0, 3);
  return shuffle(correct ? [correct, ...distractors] : distractors);
}

export default function PatternBlitzPage() {
  const { playSound } = useSound();
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [round, setRound] = useState<BlitzQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [options, setOptions] = useState<PatternOption[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [missedPatterns, setMissedPatterns] = useState<Record<string, number>>({});
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const scoreRef = useRef(0);
  const timeRef = useRef(60);
  const currentQuestion = round[questionIndex];

  useEffect(() => {
    const readBestScore = async () => {
      const saved = Number(window.localStorage.getItem("algo-arena-blitz-best") ?? 0);
      setBestScore(Number.isFinite(saved) ? saved : 0);
    };
    void readBestScore();
  }, []);

  const finishRound = useCallback(() => {
    const saved = Number(window.localStorage.getItem("algo-arena-blitz-best") ?? 0);
    const nextBest = Math.max(Number.isFinite(saved) ? saved : 0, scoreRef.current);
    window.localStorage.setItem("algo-arena-blitz-best", String(nextBest));
    setBestScore(nextBest);
    setIsRunning(false);
    setIsFinished(true);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const timerId = window.setInterval(() => {
      timeRef.current -= 1;
      setTimeLeft(Math.max(0, timeRef.current));
      if (timeRef.current <= 0) finishRound();
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [finishRound, isRunning]);

  const startRound = () => {
    playSound("click");
    const nextRound = shuffle(blitzQuestions);
    setRound(nextRound);
    setQuestionIndex(0);
    setOptions(optionsFor(nextRound[0]));
    setTimeLeft(60);
    timeRef.current = 60;
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setBestCombo(0);
    setAttempts(0);
    setCorrectAnswers(0);
    setMissedPatterns({});
    setSelectedPattern(null);
    setFeedback("");
    setHasStarted(true);
    setIsFinished(false);
    setIsRunning(true);
  };

  const answerQuestion = (pattern: PatternOption) => {
    if (!currentQuestion || selectedPattern || !isRunning) return;
    playSound("click");
    setSelectedPattern(pattern.slug);
    setAttempts((value) => value + 1);

    if (pattern.slug === currentQuestion.slug) {
      const nextCombo = combo + 1;
      const points = 10 + Math.min(combo, 10) * 2;
      scoreRef.current += points;
      setScore(scoreRef.current);
      setCombo(nextCombo);
      setBestCombo((value) => Math.max(value, nextCombo));
      setCorrectAnswers((value) => value + 1);
      setFeedback(`Correct. ${currentQuestion.hint}`);
    } else {
      setCombo(0);
      setMissedPatterns((value) => ({
        ...value,
        [currentQuestion.slug]: (value[currentQuestion.slug] ?? 0) + 1,
      }));
      setFeedback(
        `The best fit is ${currentQuestion.correctPattern}. ${currentQuestion.hint}`,
      );
    }
  };

  const nextQuestion = () => {
    playSound("click");
    if (questionIndex + 1 >= round.length) {
      finishRound();
      return;
    }
    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);
    setOptions(optionsFor(round[nextIndex]));
    setSelectedPattern(null);
    setFeedback("");
  };

  const weakestSlug = Object.entries(missedPatterns).sort(
    (left, right) => right[1] - left[1],
  )[0]?.[0];
  const accuracy =
    attempts === 0 ? 0 : Math.round((correctAnswers / attempts) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.16em] text-amber-400">
          60-SECOND ROUND
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Pattern Blitz
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Read a short problem signal, recognize its DSA pattern, and build a
          combo before the clock runs out. Your best score stays on this device.
        </p>
      </header>

      <section className="spatial-surface rounded-2xl bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-5 font-mono text-xs tabular-nums">
            <span className="text-zinc-400">
              SCORE <strong className="ml-1 text-white">{score}</strong>
            </span>
            <span className="text-zinc-400">
              BEST <strong className="ml-1 text-amber-300">{bestScore ?? "—"}</strong>
            </span>
            <span className="text-zinc-400">
              COMBO <strong className="ml-1 text-amber-300">×{combo}</strong>
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs tabular-nums ${
              timeLeft <= 10
                ? "border-rose-500/25 bg-rose-500/10 text-rose-300"
                : "border-white/10 bg-white/[0.03] text-zinc-200"
            }`}
          >
            <Timer aria-hidden="true" className="h-3.5 w-3.5" />
            00:{String(timeLeft).padStart(2, "0")}
          </span>
        </div>

        {!hasStarted && (
          <div className="py-16 text-center">
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-zinc-400">
              You have one minute to identify as many patterns as you can. A
              correct answer increases your combo and score.
            </p>
            <button
              type="button"
              onClick={startRound}
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
            >
              Start 60-Second Blitz
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        )}

        {isFinished && (
          <div className="py-12 text-center">
            <p className="font-mono text-[10px] tracking-[0.14em] text-amber-400">
              ROUND COMPLETE
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Time well spent.</h2>
            <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#08090C]/70 p-4">
                <p className="font-mono text-[10px] text-zinc-500">SCORE</p>
                <p className="mt-2 font-mono text-xl tabular-nums text-white">{score}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#08090C]/70 p-4">
                <p className="font-mono text-[10px] text-zinc-500">ACCURACY</p>
                <p className="mt-2 font-mono text-xl tabular-nums text-emerald-300">{accuracy}%</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#08090C]/70 p-4">
                <p className="font-mono text-[10px] text-zinc-500">BEST COMBO</p>
                <p className="mt-2 font-mono text-xl tabular-nums text-amber-300">×{bestCombo}</p>
              </div>
            </div>
            {weakestSlug && (
              <Link
                href={`/topic/${weakestSlug}`}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/25 px-4 text-sm font-medium text-amber-300 transition-colors hover:bg-amber-400/10"
              >
                Practice your most-missed pattern
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={startRound}
              className="mx-auto mt-4 flex min-h-11 items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Play another round
            </button>
          </div>
        )}

        {hasStarted && !isFinished && currentQuestion && (
          <div className="mt-8">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.12em] text-zinc-500">
                PATTERN SIGNAL
              </span>
              <span className="font-mono text-[10px] tabular-nums text-zinc-500">
                {questionIndex + 1} / {round.length}
              </span>
            </div>
            <p className="mt-3 min-h-24 text-lg leading-relaxed text-zinc-100 sm:text-xl">
              {currentQuestion.prompt}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {options.map((option) => {
                const isSelected = selectedPattern === option.slug;
                const isCorrect = option.slug === currentQuestion.slug;
                const resultStyle = selectedPattern
                  ? isCorrect
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                    : isSelected
                      ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                      : "border-white/[0.08] text-zinc-500"
                  : "border-white/[0.08] text-zinc-200 hover:border-amber-400/40 hover:bg-amber-400/5";
                return (
                  <button
                    key={option.slug}
                    type="button"
                    disabled={Boolean(selectedPattern) || !isRunning}
                    onClick={() => answerQuestion(option)}
                    className={`min-h-12 rounded-xl border bg-[#08090C]/70 px-4 text-left text-sm font-medium transition-colors disabled:cursor-default ${resultStyle}`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {feedback && (
              <div
                role="status"
                className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                  selectedPattern === currentQuestion.slug
                    ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-200"
                    : "border-rose-500/20 bg-rose-500/5 text-rose-200"
                }`}
              >
                {feedback}
              </div>
            )}
            {selectedPattern && (
              <button
                type="button"
                onClick={nextQuestion}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
              >
                Next Signal
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
