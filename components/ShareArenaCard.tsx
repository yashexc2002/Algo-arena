"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share2, X } from "lucide-react";
import { useSound } from "@/context/SoundContext";

type ShareArenaCardProps = {
  userName: string;
  totalSolved: number;
  totalQuestions: number;
  currentStreak: number;
  topZone: string;
};

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

export default function ShareArenaCard({
  userName,
  totalSolved,
  totalQuestions,
  currentStreak,
  topZone,
}: ShareArenaCardProps) {
  const { playSound } = useSound();
  const [isOpen, setIsOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const progress = totalQuestions === 0 ? 0 : totalSolved / totalQuestions;
    context.clearRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    context.fillStyle = "#08090C";
    context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    const glow = context.createRadialGradient(950, 60, 10, 950, 60, 620);
    glow.addColorStop(0, "rgba(245, 158, 11, 0.12)");
    glow.addColorStop(1, "rgba(8, 9, 12, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    context.strokeStyle = "rgba(255,255,255,0.035)";
    context.lineWidth = 1;
    for (let x = 0; x < CARD_WIDTH; x += 48) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, CARD_HEIGHT);
      context.stroke();
    }
    for (let y = 0; y < CARD_HEIGHT; y += 48) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(CARD_WIDTH, y);
      context.stroke();
    }

    context.strokeStyle = "rgba(255,255,255,0.1)";
    context.strokeRect(48, 48, CARD_WIDTH - 96, CARD_HEIGHT - 96);
    context.fillStyle = "#F59E0B";
    context.fillRect(80, 95, 4, 34);
    context.font = "600 26px 'JetBrains Mono', monospace";
    context.fillText("ALGO ARENA", 100, 120);
    context.fillStyle = "#71717A";
    context.font = "500 18px 'JetBrains Mono', monospace";
    context.fillText("TRAINING RECORD", 80, 184);

    context.fillStyle = "#FAFAFA";
    context.font = "600 56px 'Plus Jakarta Sans', sans-serif";
    context.fillText(userName.slice(0, 30), 80, 272, 980);
    context.fillStyle = "#A1A1AA";
    context.font = "400 22px 'Plus Jakarta Sans', sans-serif";
    context.fillText("Building consistency, one pattern at a time.", 82, 316);

    context.fillStyle = "#71717A";
    context.font = "500 16px 'JetBrains Mono', monospace";
    context.fillText("QUESTS CLEARED", 82, 392);
    context.fillStyle = "#FAFAFA";
    context.font = "600 54px 'JetBrains Mono', monospace";
    context.fillText(`${totalSolved} / ${totalQuestions}`, 80, 456);

    const trackX = 82;
    const trackY = 480;
    const trackWidth = 720;
    context.fillStyle = "rgba(255,255,255,0.1)";
    context.fillRect(trackX, trackY, trackWidth, 10);
    context.fillStyle = "#10B981";
    context.fillRect(trackX, trackY, Math.max(0, Math.min(1, progress)) * trackWidth, 10);

    context.fillStyle = "#71717A";
    context.font = "500 14px 'JetBrains Mono', monospace";
    context.fillText("CURRENT STREAK", 860, 392);
    context.fillStyle = "#FBBF24";
    context.font = "600 38px 'JetBrains Mono', monospace";
    context.fillText(`${currentStreak} DAYS`, 860, 440);
    context.fillStyle = "#71717A";
    context.font = "500 14px 'JetBrains Mono', monospace";
    context.fillText("TOP MASTERED ZONE", 860, 492);
    context.fillStyle = "#D4D4D8";
    context.font = "500 20px 'Plus Jakarta Sans', sans-serif";
    context.fillText(topZone.slice(0, 24), 860, 526, 240);

    context.fillStyle = "#71717A";
    context.font = "500 14px 'JetBrains Mono', monospace";
    context.fillText("algo-arena.in", 80, 562);
  }, [currentStreak, isOpen, topZone, totalQuestions, totalSolved, userName]);

  const copyStats = async () => {
    const stats = `${userName} — ${totalSolved}/${totalQuestions} questions solved on Algo Arena. Current streak: ${currentStreak} days. Top zone: ${topZone}.`;
    try {
      await navigator.clipboard.writeText(stats);
      window.alert("Arena stats copied.");
    } catch (error) {
      console.error("Could not copy arena stats.", error);
      window.alert("Could not copy stats. Please check clipboard permissions.");
    }
  };

  const downloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSound("click");
    const link = document.createElement("a");
    link.download = "algo-arena-card.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const modal = isOpen && typeof document !== "undefined"
    ? createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              playSound("click");
              setIsOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-card-title"
            className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111318] shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.14em] text-amber-400">
                  YOUR TRAINING RECORD
                </p>
                <h2 id="share-card-title" className="mt-1 text-lg font-semibold text-white">
                  Share Arena Card
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close share card preview"
                onClick={() => {
                  playSound("click");
                  setIsOpen(false);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4">
              <canvas
                ref={canvasRef}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                aria-label="Shareable Algo Arena progress card preview"
                className="block max-h-[52dvh] w-auto max-w-full aspect-[1200/630] rounded-xl border border-white/10"
              />
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  playSound("click");
                  void copyStats();
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
              >
                <Share2 aria-hidden="true" className="h-4 w-4" />
                Copy Stats Text
              </button>
              <button
                type="button"
                onClick={downloadCard}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Download PNG
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          playSound("click");
          setIsOpen(true);
        }}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/5 px-4 text-sm font-medium text-amber-300 transition-colors hover:border-amber-400/40 hover:bg-amber-400/10"
      >
        <Share2 aria-hidden="true" className="h-4 w-4" />
        Share Arena Card
      </button>

      {modal}
    </>
  );
}
