"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import {
  detectPattern,
  preloadPatternModel,
  type DetectionResult,
} from "@/lib/patternDetector";
import { questionsData } from "@/lib/data";
import TiltCard from "@/components/TiltCard";

interface QuestionItem {
  id: number;
  title: string;
  difficulty: string;
  link: string;
}

interface TopicEntry {
  title: string;
  questions: QuestionItem[];
}

const SAMPLE_PROMPTS = [
  {
    label: "Longest Substring",
    text: "Given a string s, find the length of the longest substring without repeating characters.",
  },
  {
    label: "Rotated Array Search",
    text: "Search for a target integer in a rotated sorted array in O(log n) runtime complexity.",
  },
  {
    label: "Top K Frequent",
    text: "Given an integer array nums and an integer k, return the k most frequent elements using a priority queue.",
  },
  {
    label: "House Robber",
    text: "Find the maximum amount of money you can rob from houses along a street without robbing two adjacent houses.",
  },
];

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  Medium: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Hard: "border-rose-500/25 bg-rose-500/10 text-rose-300",
};

export default function PatternDetectorPage() {
  const [problemText, setProblemText] = useState("");
  const [modelStatus, setModelStatus] = useState<"loading" | "ready" | "error">("loading");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Page open hote hi background mein TF.js model warm-up karna
  useEffect(() => {
    let isMounted = true;

    preloadPatternModel()
      .then(() => {
        if (isMounted) setModelStatus("ready");
      })
      .catch(() => {
        if (isMounted) setModelStatus("error");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function runDetection(inputText: string) {
    const cleaned = inputText.trim();
    if (cleaned.length < 10) {
      setErrorMsg("Please enter at least a short DSA problem description (10+ characters).");
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      const detection = await detectPattern(cleaned);
      setResult(detection);
      setModelStatus("ready");
    } catch {
      setErrorMsg("Could not run the AI model. Please refresh and try again.");
      setModelStatus("error");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSampleClick(sampleText: string) {
    setProblemText(sampleText);
    void runDetection(sampleText);
  }

  function handleClear() {
    setProblemText("");
    setResult(null);
    setErrorMsg(null);
  }

  const topicsMap = questionsData as Record<string, TopicEntry>;
  const topPrediction = result?.predictions[0] ?? null;
  const matchedTopic =
    topPrediction && topPrediction.slug ? topicsMap[topPrediction.slug] : null;
  const practiceQuestions = matchedTopic ? matchedTopic.questions.slice(0, 5) : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-zinc-100 sm:py-10">
      {/* Header Section */}
      <div className="mb-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.12em]">
          <span className="text-zinc-500">TensorFlow.js / In-browser</span>
          <span className="text-zinc-700">/</span>
          {modelStatus === "loading" && (
            <span className="text-zinc-400">Model loading</span>
          )}
          {modelStatus === "ready" && (
            <span className="inline-flex items-center gap-2 text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Model ready
            </span>
          )}
          {modelStatus === "error" && (
            <span className="text-zinc-400">Model error</span>
          )}
        </div>

        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
          DSA Pattern Detector
        </h1>
        <p className="max-w-[68ch] text-sm leading-7 text-zinc-400 sm:text-base">
          Paste any unseen LeetCode or interview problem statement. Our lightweight neural
          network predicts the most likely DSA pattern in milliseconds and links you to
          matching practice problems.
        </p>
      </div>

      {/* Input Card */}
      <section className="spatial-surface rounded-2xl bg-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] tracking-[0.12em] text-zinc-500">
            Sample prompts
          </span>
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSampleClick(sample.text)}
              className="min-h-11 rounded-lg border border-white/[0.08] bg-surface-raised px-3 text-xs text-zinc-300 transition-colors hover:border-amber-400/40 hover:text-amber-300"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <textarea
          rows={5}
          value={problemText}
          onChange={(e) => setProblemText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              void runDetection(problemText);
            }
          }}
          placeholder="Example: Given an array of integers nums and an integer k, find the total number of continuous subarrays whose sum equals k..."
          className="w-full resize-none rounded-xl border border-white/[0.08] bg-[#08090C] p-4 text-sm leading-6 text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400/50"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[10px] tracking-wide text-zinc-500">Tip: press Ctrl + Enter to analyze</span>

          <div className="flex items-center gap-2">
            {(problemText || result) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-white/10 px-3.5 py-2 text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Clear
              </button>
            )}

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => void runDetection(problemText)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? "Detecting..." : "Detect Pattern"}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-surface-raised px-3.5 py-2.5 text-sm text-zinc-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Prediction Output */}
      {result && (
        <section className="mt-8 space-y-6">
          {result.knownTokensCount === 0 ? (
            <div className="spatial-surface rounded-2xl bg-surface p-5 text-sm leading-7 text-zinc-400">
              No recognizable DSA terms were found in this text. Try pasting a real coding
              problem description (mentioning structures like array, string, tree, graph,
              subarray, sorted, or target).
            </div>
          ) : (
            topPrediction && (
              <>
                {/* Top Match Card */}
                <TiltCard className="spatial-surface rounded-2xl bg-surface p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.12em] text-zinc-500">
                        Top predicted pattern
                      </span>
                      <h2 className="mt-1 text-3xl font-semibold text-white">
                        {topPrediction.name}
                      </h2>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono tabular-nums text-xs text-zinc-200">
                        {topPrediction.confidence}% confidence
                      </span>
                      <span className="font-mono tabular-nums text-xs text-zinc-400">
                        {result.inferenceMs} ms
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-zinc-400">{topPrediction.hint}</p>

                  {topPrediction.matchedClues.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-zinc-500">Detected signals</span>
                      {topPrediction.matchedClues.map((clue) => (
                        <span
                          key={clue}
                          className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300"
                        >
                          {clue}
                        </span>
                      ))}
                    </div>
                  )}

                  {topPrediction.slug && (
                    <div className="mt-5">
                      <Link
                        href={`/topic/${topPrediction.slug}`}
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-200 transition-colors hover:text-white"
                      >
                        Open full {topPrediction.name} sheet on Algo Arena
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </TiltCard>

                {/* Top 3 Confidence Breakdown */}
                <div className="spatial-surface rounded-2xl bg-surface p-5">
                  <h3 className="mb-4 font-mono text-[10px] tracking-[0.12em] text-zinc-500">
                    Top 3 pattern probabilities
                  </h3>
                  <div className="space-y-3.5">
                    {result.predictions.map((pred, idx) => (
                      <div key={pred.name}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className={idx === 0 ? "font-medium text-zinc-100" : "text-zinc-400"}>
                            <span className="tabular-nums">{idx + 1}.</span> {pred.name}
                          </span>
                          <span className="font-mono tabular-nums text-xs text-zinc-400">
                            {pred.confidence}%
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <div
                            className={`h-full rounded-full ${
                              idx === 0 ? "bg-amber-400" : "bg-white/25"
                            }`}
                            style={{ width: `${Math.max(pred.confidence, 2)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Matching Practice Questions from Algo Arena */}
                {practiceQuestions.length > 0 && (
                  <div className="spatial-surface rounded-2xl bg-surface p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-mono text-[10px] tracking-[0.12em] text-zinc-500">
                        Practice {topPrediction.name} Now
                      </h3>
                      {topPrediction.slug && (
                        <Link
                          href={`/topic/${topPrediction.slug}`}
                          className="inline-flex min-h-11 items-center text-xs text-zinc-300 transition-colors hover:text-white"
                        >
                          View all <span className="tabular-nums">{matchedTopic?.questions.length}</span> questions
                        </Link>
                      )}
                    </div>

                    <div className="divide-y divide-white/[0.06]">
                      {practiceQuestions.map((q) => (
                        <a
                          key={q.id}
                          href={q.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center justify-between gap-3 py-4 transition-colors hover:text-white"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs tabular-nums text-zinc-500">#{q.id}</span>
                            <span className="text-sm font-medium leading-relaxed text-zinc-200">{q.title}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs ${
                                DIFFICULTY_STYLES[q.difficulty] ??
                                "border-white/10 bg-white/[0.04] text-zinc-400"
                              }`}
                            >
                              {q.difficulty}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </section>
      )}

      {/* Educational Guide (Adds Learning Value & Content Depth) */}
      <section className="mt-12 border-t border-white/[0.08] pt-8">
        <p className="mb-2 font-mono text-[10px] tracking-[0.14em] text-zinc-500">Field guide / 02</p>
        <h2 className="text-3xl font-semibold text-white">
          How to Recognize DSA Patterns in Interviews
        </h2>
        <p className="mt-2 max-w-[68ch] text-sm leading-7 text-zinc-400">
          Most coding interview questions follow repeatable structural clues. Instead of
          memorizing hundreds of solutions, train yourself to spot these trigger signals:
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="spatial-surface rounded-2xl bg-surface p-5">
            <h3 className="text-sm font-semibold text-zinc-100">
              Contiguous Subarray / Substring
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Words like longest, shortest, at most K, or window on contiguous data almost
              always point to Sliding Window or Prefix Sum.
            </p>
          </div>

          <div className="spatial-surface rounded-2xl bg-surface p-5">
            <h3 className="text-sm font-semibold text-zinc-100">
              Sorted Input or O(log n) Constraint
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Sorted arrays, rotated arrays, or minimizing/maximizing a feasible answer space
              strongly indicate Binary Search or Two Pointers.
            </p>
          </div>

          <div className="spatial-surface rounded-2xl bg-surface p-5">
            <h3 className="text-sm font-semibold text-zinc-100">
              Top K, Kth Largest, or Live Stream
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Whenever you need repeated access to minimum or maximum elements without full
              sorting, reach for a Heap (Priority Queue).
            </p>
          </div>

          <div className="spatial-surface rounded-2xl bg-surface p-5">
            <h3 className="text-sm font-semibold text-zinc-100">
              Count Ways / Min Cost / Choices
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Overlapping subproblems with optimization or counting choices signal Dynamic
              Programming; generating all valid combinations points to Backtracking.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}