"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Pause, Play, RotateCcw, Shuffle } from "lucide-react";
import { useProgress } from "@/context/ProgressContext";
import { useSound } from "@/context/SoundContext";
import { questionsData } from "@/lib/data";
import { getTopicGuide } from "@/lib/topicGuides";

type InterviewQuestion = {
  id: number;
  title: string;
  difficulty: string;
  link: string;
  slug: string;
  topicName: string;
};

type TopicData = {
  title: string;
  questions: Omit<InterviewQuestion, "slug" | "topicName">[];
};

const interviewQuestions: InterviewQuestion[] = Object.entries(questionsData).flatMap(
  ([slug, value]) => {
    const topic = value as TopicData;
    const topicName = topic.title.replace(/^\d+\.\s*/, "");
    return topic.questions.map((question) => ({
      ...question,
      slug,
      topicName,
    }));
  },
);

const ROUND_SECONDS = 45 * 60;

function chooseRandom<T>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function MockInterviewPage() {
  const { completed, loading, setQuestionCompleted } = useProgress();
  const { playSound } = useSound();
  const [selectedQuestions, setSelectedQuestions] = useState<InterviewQuestion[]>([]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const timeRef = useRef(ROUND_SECONDS);

  const createNewSet = () => {
    const unsolved = interviewQuestions.filter((question) => !completed[question.id]);
    const candidates = unsolved.length >= 2 ? unsolved : interviewQuestions;
    const firstPool = candidates.filter(
      (question) => question.difficulty === "Easy" || question.difficulty === "Medium",
    );
    const first = chooseRandom(firstPool.length ? firstPool : candidates);
    const secondPool = candidates.filter(
      (question) =>
        question.id !== first?.id &&
        (question.difficulty === "Medium" || question.difficulty === "Hard"),
    );
    const second = chooseRandom(
      secondPool.length
        ? secondPool
        : candidates.filter((question) => question.id !== first?.id),
    );
    const nextQuestions = [first, second].filter(
      (question): question is InterviewQuestion => Boolean(question),
    );

    setSelectedQuestions(nextQuestions);
    setRevealed({});
    setTimeLeft(ROUND_SECONDS);
    timeRef.current = ROUND_SECONDS;
    setIsRunning(false);
  };

  const startMock = () => {
    playSound("click");
    if (selectedQuestions.length === 0) createNewSet();
    setIsRunning(true);
  };

  const resetTimer = () => {
    playSound("click");
    timeRef.current = ROUND_SECONDS;
    setTimeLeft(ROUND_SECONDS);
    setIsRunning(false);
  };

  useEffect(() => {
    if (!isRunning) return;
    const timerId = window.setInterval(() => {
      timeRef.current = Math.max(0, timeRef.current - 1);
      setTimeLeft(timeRef.current);
      if (timeRef.current === 0) setIsRunning(false);
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [isRunning]);

  const toggleReveal = (questionId: number) => {
    playSound("click");
    setRevealed((value) => ({ ...value, [questionId]: !value[questionId] }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.16em] text-amber-400">
          BLIND RECOGNITION PRACTICE
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Mock Interview
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Work through two questions without seeing their patterns. Take time to
          clarify the problem, explain your approach, and check complexity.
        </p>
      </header>

      <section className="spatial-surface rounded-2xl bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
              INTERVIEW TIMER
            </p>
            <p
              aria-live="polite"
              className={`mt-2 font-mono text-4xl font-medium tabular-nums sm:text-5xl ${
                timeLeft <= 300 ? "text-amber-300" : "text-white"
              }`}
            >
              {formatTime(timeLeft)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isRunning ? (
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  setIsRunning(false);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm text-zinc-200 transition-colors hover:bg-white/[0.05]"
              >
                <Pause aria-hidden="true" className="h-4 w-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={startMock}
                disabled={loading || timeLeft === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play aria-hidden="true" className="h-4 w-4" />
                {timeLeft === ROUND_SECONDS ? "Start 45-Min Mock" : "Resume"}
              </button>
            )}
            <button
              type="button"
              onClick={resetTimer}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm text-zinc-300 transition-colors hover:bg-white/[0.05]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("click");
                createNewSet();
              }}
              disabled={loading}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm text-zinc-300 transition-colors hover:border-amber-400/30 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Shuffle aria-hidden="true" className="h-4 w-4" />
              New Set
            </button>
          </div>
        </div>
        {timeLeft === 0 && (
          <p role="status" className="mt-4 text-sm text-amber-300">
            Time is up. Reset the timer or choose a new set for another round.
          </p>
        )}
      </section>

      {selectedQuestions.length === 0 ? (
        <section className="spatial-surface rounded-2xl bg-surface p-6 text-center">
          <h2 className="text-lg font-semibold text-white">Your interview set is ready to draw.</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            The set contains one Easy or Medium question and one Medium or Hard
            question. Topic names stay hidden until you ask for a hint.
          </p>
          <button
            type="button"
            onClick={() => {
              playSound("click");
              createNewSet();
            }}
            disabled={loading}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/25 px-4 text-sm font-medium text-amber-300 transition-colors hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Shuffle aria-hidden="true" className="h-4 w-4" />
            Draw a Question Set
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {selectedQuestions.map((question, index) => {
            const guide = getTopicGuide(question.slug);
            const isRevealed = Boolean(revealed[question.id]);
            const isSolved = Boolean(completed[question.id]);
            return (
              <article
                key={`${question.slug}-${question.id}`}
                className="spatial-surface rounded-2xl bg-surface p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.12em] text-zinc-500">
                      QUESTION {String(index + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-2 text-lg font-semibold text-white sm:text-xl">
                      {question.title}
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-300">
                    {question.difficulty}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {question.link && question.link !== "nan" && (
                    <a
                      href={question.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playSound("click")}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-zinc-300 transition-colors hover:border-amber-400/30 hover:text-amber-300"
                    >
                      Open on LeetCode
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleReveal(question.id)}
                    className="inline-flex min-h-10 items-center rounded-lg border border-amber-400/20 px-3 text-sm text-amber-300 transition-colors hover:bg-amber-400/10"
                  >
                    {isRevealed ? "Hide Pattern Hint" : "Reveal Pattern Hint"}
                  </button>
                  <div className="inline-flex min-h-10 items-center gap-2 text-sm text-zinc-300">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSolved}
                      aria-label={`${isSolved ? "Unmark" : "Mark"} ${question.title} as solved`}
                      disabled={loading}
                      onClick={() => {
                        playSound(isSolved ? "click" : question.difficulty === "Hard" ? "boss" : "coin");
                        void setQuestionCompleted(question.id, !isSolved);
                      }}
                      className={`inline-flex h-5 w-5 items-center justify-center rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        isSolved
                          ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                          : "border-white/25 bg-white/[0.03] hover:border-emerald-400/50"
                      }`}
                    >
                      {isSolved && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                    </button>
                    <span>Mark Solved</span>
                  </div>
                </div>

                {isRevealed && (
                  <div className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-4">
                    <p className="font-mono text-[10px] tracking-[0.12em] text-amber-300">
                      {question.topicName}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      {guide?.coreStrategy[0] ?? guide?.summary}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      <p className="text-center text-xs text-zinc-500">
        Progress is saved on the existing account document when you mark a question solved.
        <span className="mx-1">·</span>
        <Link href="/cheatsheet" className="text-amber-300 hover:text-amber-200">
          Review complexity notes
        </Link>
      </p>
    </div>
  );
}
