"use client";

import { useEffect, useState } from "react";

type ActivityDay = {
  date: string;
  count: number;
  label: string;
};

type HeatmapStats = {
  days: ActivityDay[];
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
};

const EMPTY_STATS: HeatmapStats = {
  days: [],
  currentStreak: 0,
  longestStreak: 0,
  activeDays: 0,
};

const intensityClass = (count: number) => {
  if (count === 0) return "border-white/5 bg-zinc-900";
  if (count === 1) return "border-emerald-900 bg-emerald-900";
  if (count <= 3) return "border-emerald-700 bg-emerald-700";
  if (count <= 5) return "border-emerald-500 bg-emerald-500";
  return "border-emerald-400 bg-emerald-400";
};

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ConsistencyHeatmap({
  activityLog,
}: {
  activityLog: Record<string, number>;
}) {
  const [stats, setStats] = useState<HeatmapStats>(EMPTY_STATS);

  useEffect(() => {
    let active = true;
    const calculateStats = async () => {
      const today = new Date();
      const todayKey = localDateKey(today);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const days: ActivityDay[] = [];

      for (let offset = 111; offset >= 0; offset -= 1) {
        const date = new Date(today);
        date.setDate(date.getDate() - offset);
        const key = localDateKey(date);
        const count = activityLog[key] ?? 0;
        const formatted = date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
        days.push({
          date: key,
          count,
          label: `${count} solved on ${formatted}`,
        });
      }

      let currentStreak = 0;
      const streakDate = new Date(
        activityLog[todayKey] ? today.getTime() : yesterday.getTime(),
      );
      while (activityLog[localDateKey(streakDate)] > 0) {
        currentStreak += 1;
        streakDate.setDate(streakDate.getDate() - 1);
      }

      const activeDates = Object.keys(activityLog)
        .filter((date) => activityLog[date] > 0)
        .sort();
      let longestStreak = 0;
      let run = 0;
      let previousDate: Date | null = null;
      for (const dateKey of activeDates) {
        const [year, month, day] = dateKey.split("-").map(Number);
        const date = new Date(year, month - 1, day);
        if (previousDate) {
          const difference = Math.round(
            (date.getTime() - previousDate.getTime()) / 86400000,
          );
          run = difference === 1 ? run + 1 : 1;
        } else {
          run = 1;
        }
        longestStreak = Math.max(longestStreak, run);
        previousDate = date;
      }

      await Promise.resolve();
      if (active) {
        setStats({
          days,
          currentStreak,
          longestStreak,
          activeDays: activeDates.length,
        });
      }
    };

    void calculateStats();
    return () => {
      active = false;
    };
  }, [activityLog]);

  return (
    <section
      aria-label="Practice consistency"
      className="mt-4 rounded-xl border border-white/[0.08] bg-[#08090C]/70 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
            LAST 16 WEEKS
          </p>
          <h3 className="mt-1 text-sm font-semibold text-zinc-100">Practice consistency</h3>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] text-zinc-400">
          <span>
            Current streak <strong className="text-amber-400">{stats.currentStreak}d</strong>
          </span>
          <span>
            Longest <strong className="text-zinc-100">{stats.longestStreak}d</strong>
          </span>
          <span>
            Active days <strong className="text-zinc-100">{stats.activeDays}</strong>
          </span>
        </div>
      </div>
      <div
        className="mt-4 grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1"
        aria-label="Daily solved questions for the last 16 weeks"
      >
        {stats.days.map((day) => (
          <span
            key={day.date}
            title={day.label}
            aria-label={day.label}
            className={`h-3 w-3 rounded-[3px] border ${intensityClass(day.count)}`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1.5 font-mono text-[9px] text-zinc-500">
        <span>Less</span>
        {[0, 1, 2, 4, 6].map((count) => (
          <span
            key={count}
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-[3px] border ${intensityClass(count)}`}
          />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
