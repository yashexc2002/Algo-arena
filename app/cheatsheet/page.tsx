"use client";

import { useState } from "react";
import Link from "next/link";
import { useSound } from "@/context/SoundContext";

type PatternReference = {
  slug: string;
  name: string;
  intuition: string;
  complexity: string;
};

const patterns: PatternReference[] = [
  {
    slug: "two-pointers",
    name: "Two Pointers",
    intuition: "Move two positions while maintaining a relation between them.",
    complexity: "Usually O(n) time and O(1) extra space.",
  },
  {
    slug: "sliding-window",
    name: "Sliding Window",
    intuition: "Maintain a valid contiguous range as its boundaries advance.",
    complexity: "Usually O(n) time; O(k) state for distinct window values.",
  },
  {
    slug: "prefix-sum",
    name: "Prefix Sum",
    intuition: "Reuse cumulative totals to answer range or balance questions.",
    complexity: "Usually O(n) preprocessing and O(n) map space.",
  },
  {
    slug: "binary-search",
    name: "Binary Search",
    intuition: "Halve a sorted or monotonic search space while preserving a boundary.",
    complexity: "O(log n) checks, multiplied by the feasibility-check cost.",
  },
  {
    slug: "sorting",
    name: "Sorting",
    intuition: "Establish an order that makes grouping, scanning, or choices simpler.",
    complexity: "Typically O(n log n) time.",
  },
  {
    slug: "linked-list",
    name: "Linked List",
    intuition: "Rewire node references while preserving access to the remaining chain.",
    complexity: "Often O(n) time and O(1) extra space.",
  },
  {
    slug: "stack",
    name: "Stack",
    intuition: "Keep unresolved items in last-in, first-out order.",
    complexity: "Usually O(n) time and O(n) auxiliary space.",
  },
  {
    slug: "queue",
    name: "Queue",
    intuition: "Process work in arrival order, often one level or time slice at a time.",
    complexity: "Usually O(n) time and O(n) space.",
  },
  {
    slug: "recursion",
    name: "Recursion",
    intuition: "Define a problem through smaller subproblems and explicit base cases.",
    complexity: "Depends on branching and depth; stack space follows recursion depth.",
  },
  {
    slug: "backtracking",
    name: "Backtracking",
    intuition: "Choose, explore, undo, and prune invalid partial candidates.",
    complexity: "Often exponential in the number of choices.",
  },
  {
    slug: "tree",
    name: "Tree",
    intuition: "Use hierarchy, traversal order, and subtree summaries.",
    complexity: "Usually O(n) time and O(h) traversal space.",
  },
  {
    slug: "heap-(priority-queue)",
    name: "Heap / Priority Queue",
    intuition: "Repeatedly access the current minimum or maximum efficiently.",
    complexity: "O(log n) insertion/removal; O(1) peek.",
  },
  {
    slug: "greedy",
    name: "Greedy",
    intuition: "Make the locally best choice only when an exchange or invariant proves it safe.",
    complexity: "Often O(n log n) when sorting is required.",
  },
  {
    slug: "breadth-first-search-(bfs)",
    name: "Breadth-First Search",
    intuition: "Explore an unweighted graph by distance layers.",
    complexity: "O(V + E) time and O(V) space.",
  },
  {
    slug: "graph-theory",
    name: "Graph Theory",
    intuition: "Represent relationships as vertices and edges, then analyze connectivity or order.",
    complexity: "Common traversals are O(V + E).",
  },
  {
    slug: "matrix",
    name: "Matrix",
    intuition: "Track row/column coordinates and exploit grid neighborhoods or symmetry.",
    complexity: "Usually O(rows × columns) time.",
  },
  {
    slug: "dynamic-programming",
    name: "Dynamic Programming",
    intuition: "Reuse overlapping subproblem answers through a clear state and transition.",
    complexity: "Number of states × work per transition.",
  },
];

const clueFilters = [
  {
    id: "contiguous",
    label: "Contiguous Subarray",
    slugs: ["sliding-window", "prefix-sum"],
  },
  {
    id: "sorted",
    label: "Sorted Array",
    slugs: ["two-pointers", "binary-search", "sorting"],
  },
  {
    id: "top-k",
    label: "Top K / Stream",
    slugs: ["heap-(priority-queue)", "sorting", "queue"],
  },
  {
    id: "shortest-path",
    label: "Shortest Path",
    slugs: ["breadth-first-search-(bfs)", "graph-theory"],
  },
  {
    id: "combinations",
    label: "All Combinations",
    slugs: ["backtracking", "recursion"],
  },
  {
    id: "optimization",
    label: "Optimization / Ways",
    slugs: ["dynamic-programming", "greedy", "binary-search"],
  },
];

const inputTargets = [
  ["N ≤ 10", "O(N!), O(2^N), or O(N·2^N)", "Backtracking, bitmasking, exhaustive search"],
  ["N ≤ 20", "O(2^N) may fit with pruning", "Subset DP, bitmask states"],
  ["N ≤ 1,000", "O(N²) may be practical", "Pairwise DP, nested scans"],
  ["N ≤ 100,000", "O(N log N) is a common target", "Sorting, heaps, binary search"],
  ["N ≤ 1,000,000", "Aim near O(N) or O(N log N)", "Linear scans, hash maps, prefix sums"],
  ["Very large / streaming", "O(log N) per update or better", "Heaps, balanced trees, carefully bounded state"],
];

const dataStructureCosts = [
  ["Dynamic array", "O(1)", "O(n)", "O(n)", "O(1)"],
  ["Singly linked list", "O(1)*", "O(n)", "O(1)*", "O(1)*"],
  ["Stack", "O(1)", "O(n)", "O(1)", "O(1)"],
  ["Queue / deque", "O(1)", "O(n)", "O(1)", "O(1)"],
  ["Hash map", "O(1) average", "O(n)", "O(1) average", "O(n)"],
  ["Balanced search tree", "O(log n)", "O(n)", "O(log n)", "O(log n)"],
  ["Binary heap", "O(1) peek", "O(n)", "O(log n)", "O(log n)"],
  ["Union-Find", "O(α(n))*", "O(n)", "O(α(n))*", "O(α(n))*"],
];

const sortingCosts = [
  ["Merge sort", "O(n log n)", "O(n log n)", "O(n)", "Stable"],
  ["Heap sort", "O(n log n)", "O(n log n)", "O(1)", "Not stable"],
  ["Quick sort", "O(n log n)", "O(n²)", "O(log n) avg", "Usually not stable"],
  ["Counting sort", "O(n + k)", "O(n + k)", "O(n + k)", "Stable with careful implementation"],
];

export default function CheatsheetPage() {
  const { playSound } = useSound();
  const [selectedClue, setSelectedClue] = useState<string | null>(null);
  const selectedFilter = clueFilters.find((filter) => filter.id === selectedClue);
  const visiblePatterns = selectedFilter
    ? patterns.filter((pattern) => selectedFilter.slugs.includes(pattern.slug))
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-16">
      <header className="max-w-3xl">
        <p className="font-mono text-[10px] tracking-[0.16em] text-amber-400">
          QUICK REFERENCE
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Complexity Cheatsheet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Use input limits to estimate a reasonable solution shape, then match the
          problem clues to a pattern. These are interview heuristics, not strict
          guarantees: constant factors, constraints, and language matter.
        </p>
      </header>

      <section className="space-y-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
            FIRST: CHECK THE CONSTRAINTS
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Input size → target complexity
          </h2>
        </div>
        <div className="spatial-surface overflow-x-auto rounded-2xl bg-surface">
          <table className="w-full min-w-[650px] border-collapse text-left text-sm">
            <thead className="bg-white/[0.03] font-mono text-[10px] tracking-wide text-zinc-500">
              <tr>
                <th scope="col" className="px-5 py-4">Input size</th>
                <th scope="col" className="px-5 py-4">Common target</th>
                <th scope="col" className="px-5 py-4">Often considered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-zinc-300">
              {inputTargets.map(([size, target, examples]) => (
                <tr key={size} className="transition-colors hover:bg-white/[0.025]">
                  <th scope="row" className="px-5 py-4 font-mono text-xs font-medium text-amber-300">{size}</th>
                  <td className="px-5 py-4">{target}</td>
                  <td className="px-5 py-4 text-zinc-400">{examples}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-relaxed text-zinc-500">
          * α(n) is the inverse Ackermann function and is effectively constant for
          practical input sizes. Linked-list O(1) operations assume the relevant
          node reference is already available.
        </p>
      </section>

      <section className="space-y-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
            THEN: MATCH A CLUE
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Pattern decision tree
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Choose the strongest clue in the prompt. More than one pattern can
            apply; use the constraints to decide which one fits the required output.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {clueFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={selectedClue === filter.id}
              onClick={() => {
                playSound("click");
                setSelectedClue((current) => current === filter.id ? null : filter.id);
              }}
              className={`min-h-10 rounded-full border px-3 text-sm transition-colors ${
                selectedClue === filter.id
                  ? "border-amber-400/35 bg-amber-400/10 text-amber-300"
                  : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/20 hover:text-white"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        {selectedFilter && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePatterns.map((pattern) => (
              <article
                key={`${selectedFilter.id}-${pattern.slug}`}
                className="spatial-surface rounded-xl bg-surface p-4"
              >
                <h3 className="font-semibold text-white">{pattern.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {pattern.intuition}
                </p>
                <p className="mt-3 font-mono text-[10px] text-emerald-300">
                  {pattern.complexity}
                </p>
                <Link
                  href={`/topic/${pattern.slug}`}
                  onClick={() => playSound("click")}
                  className="mt-4 inline-flex min-h-9 items-center text-sm font-medium text-amber-300 transition-colors hover:text-amber-200"
                >
                  Open study guide <span aria-hidden="true" className="ml-1">→</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
            REFERENCE TABLES
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Data structures and sorting
          </h2>
        </div>
        <div className="spatial-surface overflow-x-auto rounded-2xl bg-surface">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <caption className="sr-only">Typical data structure operation costs</caption>
            <thead className="bg-white/[0.03] font-mono text-[10px] tracking-wide text-zinc-500">
              <tr>
                {["Structure", "Access / peek", "Space", "Insert", "Remove"].map((heading) => (
                  <th key={heading} scope="col" className="px-5 py-4">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-zinc-300">
              {dataStructureCosts.map(([name, access, space, insert, remove]) => (
                <tr key={name} className="transition-colors hover:bg-white/[0.025]">
                  <th scope="row" className="px-5 py-4 font-medium text-white">{name}</th>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-300">{access}</td>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-300">{space}</td>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-300">{insert}</td>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-300">{remove}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="spatial-surface overflow-x-auto rounded-2xl bg-surface">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <caption className="sr-only">Typical comparison sorting algorithm costs</caption>
            <thead className="bg-white/[0.03] font-mono text-[10px] tracking-wide text-zinc-500">
              <tr>
                {["Algorithm", "Average time", "Worst time", "Extra space", "Stability"].map((heading) => (
                  <th key={heading} scope="col" className="px-5 py-4">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-zinc-300">
              {sortingCosts.map(([name, average, worst, space, stability]) => (
                <tr key={name} className="transition-colors hover:bg-white/[0.025]">
                  <th scope="row" className="px-5 py-4 font-medium text-white">{name}</th>
                  <td className="px-5 py-4 font-mono text-xs">{average}</td>
                  <td className="px-5 py-4 font-mono text-xs">{worst}</td>
                  <td className="px-5 py-4 font-mono text-xs">{space}</td>
                  <td className="px-5 py-4 text-zinc-400">{stability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
