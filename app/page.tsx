"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSound } from "@/context/SoundContext";
import { useProgress } from "@/context/ProgressContext";
import { questionsData } from "@/lib/data";
import { getActiveStreak } from "@/lib/utils";
import TiltCard from "@/components/TiltCard";
import ParallaxBackdrop from "@/components/ParallaxBackdrop";
import ConsistencyHeatmap from "@/components/ConsistencyHeatmap";
import ShareArenaCard from "@/components/ShareArenaCard";

type ArenaQuestion = {
  id: number;
  title: string;
  difficulty: string;
  link: string;
};

type TopicData = {
  title: string;
  questions: ArenaQuestion[];
};

const dsaTopics = Object.entries(questionsData).map(([id, value]) => {
  const topic = value as TopicData;
  return {
    id,
    name: topic.title,
    total: topic.questions.length,
    questions: topic.questions,
  };
});

const getXpForDifficulty = (diff: string) => (diff === "Easy" ? 10 : diff === "Medium" ? 20 : 50);

export default function Home() {
  const { user } = useAuth();
  const { playSound } = useSound();
  const {
    completed,
    currentStreak,
    maxStreak,
    lastSolvedDate,
    revisionIds,
    notes,
    activityLog,
  } = useProgress();
  const [activeStreak, setActiveStreak] = useState(0);

  useEffect(() => {
    const updateStreak = () => {
      setActiveStreak(
        getActiveStreak(currentStreak, lastSolvedDate, new Date()),
      );
    };
    updateStreak();
  }, [currentStreak, lastSolvedDate]);

  let totalXP = 0;
  let maxXP = 0;
  dsaTopics.forEach((topic) => {
    topic.questions.forEach((q: { id: number; difficulty: string }) => {
      const xp = getXpForDifficulty(q.difficulty);
      maxXP += xp;
      if (completed[q.id]) totalXP += xp;
    });
  });

  const playerLevel = Math.floor(totalXP / 100) + 1;
  const xpPercentage = maxXP === 0 ? 0 : Math.round((totalXP / maxXP) * 100);
  const totalQuestCount = dsaTopics.reduce((total, topic) => total + topic.total, 0);
  const totalSolvedCount = dsaTopics.reduce(
    (total, topic) =>
      total + topic.questions.filter((q: { id: number }) => completed[q.id]).length,
    0,
  );
  const currentBoss = dsaTopics.find((topic) =>
    topic.questions.some((q: { id: number }) => !completed[q.id]),
  );
  const revisionQueue = revisionIds.flatMap((revisionId) => {
    for (const topic of dsaTopics) {
      const question = topic.questions.find(
        (candidate) => String(candidate.id) === String(revisionId),
      );
      if (question) {
        return [
          {
            ...question,
            topicId: topic.id,
            topicName: topic.name.replace(/^\d+\.\s*/, ""),
            note: notes[String(question.id)],
          },
        ];
      }
    }
    return [];
  });
  const topMasteredZone = dsaTopics
    .map((topic) => ({
      name: topic.name.replace(/^\d+\.\s*/, ""),
      solved: topic.questions.filter((question) => completed[question.id]).length,
    }))
    .sort((left, right) => right.solved - left.solved)[0];

  return (
    <div className="relative isolate pb-8">
      <ParallaxBackdrop />
      <div className="relative z-10 space-y-16 pb-12 sm:space-y-20">
        <section className="grid items-center gap-10 pt-5 sm:pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-12">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              A focused arena for problem solving
            </div>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              Master DSA Through Patterns
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
              Practice across focused topic zones, keep a clear record of your progress, and
              learn to recognize the patterns behind each problem.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/pattern-detector"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
              >
                Launch Pattern Detector
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <a
                href="#zones"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/15 px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.04]"
              >
                Explore the zones
              </a>
            </div>

            <div className="mt-9 border-t border-white/[0.08] pt-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-400">
                {user ? (
                  <>
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="text-zinc-200">
                      {user.displayName || user.email || "Welcome back"}
                    </span>
                    <span>Progress synced to your account</span>
                  </>
                ) : (
                  <span>Sign in to save your progress and keep your streak.</span>
                )}
              </div>
              {user && (
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-zinc-400">
                  <span>LEVEL <span className="text-white">{playerLevel}</span></span>
                  <span>XP <span className="text-white">{totalXP} / {maxXP}</span></span>
                  <span>STREAK <span className="text-white">{activeStreak} days</span></span>
                  <span>BEST <span className="text-white">{maxStreak} days</span></span>
                  <span className="text-zinc-300">{xpPercentage}% complete</span>
                </div>
              )}
              {user && (
                <div
                  className="mt-3 h-1 w-full max-w-lg overflow-hidden rounded-full bg-white/[0.08]"
                  role="progressbar"
                  aria-label="Experience progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={xpPercentage}
                >
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <TiltCard className="spatial-surface overflow-hidden rounded-3xl bg-surface p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-500">
                  ARENA TELEMETRY
                </p>
                <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                  Your training overview
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[10px] text-zinc-300">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                LIVE
              </span>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-[#08090C]/70 p-3 sm:p-4">
                <p className="font-mono text-[10px] tracking-wide text-zinc-500">SOLVED</p>
                <p className="mt-2 font-mono text-xl font-medium tabular-nums text-white sm:text-2xl">
                  {totalSolvedCount}
                  <span className="text-sm text-zinc-500">/{totalQuestCount}</span>
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#08090C]/70 p-3 sm:p-4">
                <p className="font-mono text-[10px] tracking-wide text-zinc-500">ZONES</p>
                <p className="mt-2 font-mono text-xl font-medium tabular-nums text-white sm:text-2xl">
                  {String(dsaTopics.length).padStart(2, "0")}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#08090C]/70 p-3 sm:p-4">
                <p className="font-mono text-[10px] tracking-wide text-zinc-500">QUESTS</p>
                <p className="mt-2 font-mono text-xl font-medium tabular-nums text-white sm:text-2xl">
                  {totalQuestCount}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-wide text-zinc-500">CURRENT HERO</p>
                <p className="mt-1 truncate text-sm font-medium text-zinc-100">
                  {user?.displayName || user?.email || "Guest challenger"}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-wide text-zinc-500">NEXT BOSS</p>
                <p className="mt-1 truncate text-sm font-medium text-amber-300">
                  {currentBoss ? currentBoss.name.replace(/^\d+\.\s*/, "") : "All zones cleared"}
                </p>
              </div>
            </div>

            <Link
              href="/pattern-detector"
              className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 transition-colors hover:border-white/20 hover:bg-white/[0.06]"
            >
              <span className="min-w-0">
                <span className="block font-mono text-[10px] tracking-wide text-zinc-500">
                  QUICK LAUNCH
                </span>
                <span className="mt-1 block truncate text-sm font-medium text-white">
                  Local TensorFlow.js Pattern Detector
                </span>
              </span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
            </Link>
              <ConsistencyHeatmap activityLog={activityLog} />
            </TiltCard>
            <ShareArenaCard
              userName={user?.displayName || user?.email || "Arena Challenger"}
              totalSolved={totalSolvedCount}
              totalQuestions={totalQuestCount}
              currentStreak={activeStreak}
              topZone={
                topMasteredZone && topMasteredZone.solved > 0
                  ? topMasteredZone.name
                  : "No zone cleared yet"
              }
            />
          </div>
        </section>

        <section id="zones" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-500">
                THE WORLD MAP
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                17 DSA zones
              </h2>
            </div>
            <p className="max-w-sm text-sm text-zinc-400">
              Pick a zone, work through its quests, and build a balanced practice record.
            </p>
          </div>

          <section className="spatial-surface mb-5 rounded-2xl bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.14em] text-amber-400">
                  REVISION QUEUE
                </p>
                <h3 className="mt-1 text-lg font-semibold text-white">
                  Questions to revisit
                  <span className="ml-2 font-mono text-xs font-normal tabular-nums text-zinc-500">
                    {revisionQueue.length}
                  </span>
                </h3>
              </div>
              {revisionQueue.length > 0 && (
                <span className="rounded-full border border-amber-400/20 bg-amber-400/5 px-2.5 py-1 font-mono text-[10px] text-amber-300">
                  BOOKMARKED
                </span>
              )}
            </div>
            {revisionQueue.length > 0 ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {revisionQueue.map((question) => (
                  <li
                    key={`${question.topicId}-${question.id}`}
                    className="min-w-0 rounded-xl border border-white/[0.07] bg-[#08090C]/60 p-3"
                  >
                    <a
                      href={question.link && question.link !== "nan" ? question.link : `/topic/${question.topicId}`}
                      target={question.link && question.link !== "nan" ? "_blank" : undefined}
                      rel={question.link && question.link !== "nan" ? "noopener noreferrer" : undefined}
                      onClick={() => playSound("click")}
                      className="block truncate text-sm font-medium text-zinc-100 transition-colors hover:text-amber-300"
                    >
                      {question.title}
                      <ArrowUpRight aria-hidden="true" className="ml-1 inline h-3.5 w-3.5" />
                    </a>
                    <p className="mt-1 truncate font-mono text-[10px] text-zinc-500">
                      {question.topicName}
                      {question.note ? ` · ${question.note}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Bookmark questions from any topic to build a focused revision list. Your saved notes will appear here too.
              </p>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dsaTopics.map((topic, index) => {
              const completedInThisTopic = topic.questions.filter(
                (q: { id: number }) => completed[q.id],
              ).length;
              const progress =
                topic.total === 0 ? 0 : (completedInThisTopic / topic.total) * 100;
              const cleanTitle = topic.name.replace(/^\d+\.\s*/, "");

              return (
                <TiltCard
                  key={topic.id}
                  className="spatial-surface group rounded-2xl bg-surface transition-colors hover:border-amber-400/40"
                >
                  <Link
                    href={`/topic/${topic.id}`}
                    onMouseEnter={() => playSound("hover")}
                    className="block min-h-[190px] rounded-2xl p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs tracking-wide text-amber-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      />
                    </div>
                    <h3 className="mt-6 line-clamp-2 min-h-12 text-lg font-semibold text-zinc-100">
                      {cleanTitle}
                    </h3>
                    <div className="mt-4 flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                      <span className="text-zinc-500">{topic.total} quests</span>
                      <span className="text-zinc-300">
                        {completedInThisTopic} / {topic.total} solved
                      </span>
                    </div>
                    <div
                      className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]"
                      role="progressbar"
                      aria-label={`${cleanTitle} completion`}
                      aria-valuemin={0}
                      aria-valuemax={topic.total}
                      aria-valuenow={completedInThisTopic}
                    >
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </section>

        <TiltCard className="spatial-surface flex flex-col gap-4 rounded-xl bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
              CREATOR PROFILE
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">Built by Yash Oberoi.</h2>
          </div>
          <a
            href="https://www.linkedin.com/in/yash-oberoi-12547a370"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400 hover:text-zinc-950"
          >
            LinkedIn
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </TiltCard>

        <section className="mx-auto max-w-5xl space-y-9 pt-2">
          <header className="max-w-3xl">
            <p className="font-mono text-[10px] tracking-[0.16em] text-amber-400">
              THE PRACTICE NOTES
            </p>
            <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-white">
              How to use Algo Arena to crack interviews
            </h2>
          </header>

          <div className="max-w-[72ch] space-y-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
            <p>
              Technical interviews reward more than knowing a few clever solutions. They measure
              how consistently you can recognize patterns, explain your thinking, and write
              reliable code under pressure. That is why tracking your Data Structures and
              Algorithms progress matters. A clear record shows which topics you have practiced,
              where your confidence is growing, and which skills still need focused attention.
            </p>
            <p>
              Algo Arena gives your preparation a structured training ground. Work through topic
              zones such as arrays, strings, trees, and graphs, then mark questions complete as
              you solve them. Reviewing your progress helps you avoid practicing only familiar
              problems and encourages balanced interview preparation. Use the tracker to set a
              realistic weekly target, revisit questions that took extra effort, and gradually
              increase the difficulty of your challenges.
            </p>
            <p>
              Consistency is the advantage that compounds. Even one focused problem each day can
              build stronger recall and problem-solving speed when you keep showing up. Before
              looking at an editorial, spend time clarifying constraints, considering edge cases,
              and comparing possible approaches. Afterward, record what you learned and return to
              the problem later without hints. This active repetition turns isolated practice into
              lasting skill.
            </p>
            <p>
              Treat Algo Arena as a progress dashboard, not a race. Combine it with mock
              interviews, timed sessions, and clear communication practice. With steady effort
              and honest tracking, you can turn a large DSA syllabus into manageable milestones
              and approach your next technical interview with a stronger, more confident process.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="spatial-surface rounded-xl bg-surface p-5">
              <p className="font-mono text-[10px] tracking-[0.12em] text-amber-400">01 / RECOGNIZE</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Pattern recognition</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                Start from the input shape and constraints. Ask what operations repeat, what
                ordering is available, and whether the task concerns a contiguous range or a
                relationship between elements.
              </p>
            </article>
            <article className="spatial-surface rounded-xl bg-surface p-5">
              <p className="font-mono text-[10px] tracking-[0.12em] text-amber-400">02 / REVISIT</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Spaced repetition</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                Return to a solved problem after a delay, first without notes. Reconstruct the
                invariant and explain why the approach works before checking your previous
                solution.
              </p>
            </article>
            <article className="spatial-surface rounded-xl bg-surface p-5 sm:col-span-2">
              <p className="font-mono text-[10px] tracking-[0.12em] text-amber-400">03 / SIMULATE</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Timed mock practice</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                Set a realistic time limit, clarify assumptions aloud, and reserve time to test
                edge cases. Finish by comparing the solution&apos;s time and space costs with
                alternatives.
              </p>
            </article>
          </div>

          <section className="max-w-4xl">
            <h3 className="text-xl font-semibold text-white">Frequently asked questions</h3>
            <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <details className="py-4">
                <summary className="cursor-pointer pr-6 text-sm font-medium text-zinc-100">
                  How many questions should I solve each day?
                </summary>
                <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-zinc-400">
                  One carefully reviewed question is a strong daily baseline. Add more when your
                  schedule allows, but make sure you can explain the pattern, complexity, and
                  edge cases instead of optimizing only for volume.
                </p>
              </details>
              <details className="py-4">
                <summary className="cursor-pointer pr-6 text-sm font-medium text-zinc-100">
                  How does the local TensorFlow.js Pattern Detector work?
                </summary>
                <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-zinc-400">
                  It loads the model and vocabulary files from Algo Arena, then runs pattern
                  inference in your browser using TensorFlow.js. Your problem description is
                  analyzed locally by the detector.
                </p>
              </details>
              <details className="py-4">
                <summary className="cursor-pointer pr-6 text-sm font-medium text-zinc-100">
                  How does my progress sync?
                </summary>
                <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-zinc-400">
                  Sign in to save completed questions to your account. When you return while
                  signed in, Algo Arena loads that saved progress so your record can continue
                  across sessions.
                </p>
              </details>
            </div>
          </section>
        </section>
      </div>
    </div>
  );
}
