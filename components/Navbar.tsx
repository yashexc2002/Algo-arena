"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Terminal, Volume2, VolumeX, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSound } from "@/context/SoundContext";

const secondaryLinks = [
  { href: "/pattern-detector", label: "AI Detector" },
  { href: "/pattern-blitz", label: "Blitz" },
  { href: "/mock-interview", label: "Mock" },
  { href: "/cheatsheet", label: "Cheatsheet" },
];

export default function Navbar() {
  const { user, signInWithGoogle, logout } = useAuth();
  const { isSoundOn, toggleSound, playSound } = useSound();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderLinks = (mobile = false) =>
    secondaryLinks.map((item) => {
      const active = pathname === item.href;
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => {
            playSound("click");
            if (mobile) setMobileMenuOpen(false);
          }}
          tabIndex={mobile && !mobileMenuOpen ? -1 : undefined}
          className={`inline-flex min-h-10 items-center rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
            active
              ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
              : "border-transparent text-zinc-400 hover:border-white/[0.08] hover:text-white"
          }`}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#08090C]/95 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-6">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => playSound("click")}
            className="flex min-h-11 min-w-0 items-center gap-2 text-white"
          >
            <Terminal aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400" />
            <span className="truncate font-mono text-[11px] font-semibold tracking-[0.16em] sm:text-xs">
              ALGO <span className="text-amber-400">ARENA</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {renderLinks()}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <button
            onClick={() => {
              toggleSound();
              if (!isSoundOn) playSound("click");
            }}
            aria-label={isSoundOn ? "Turn sound off" : "Turn sound on"}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-zinc-400 transition-colors hover:text-white"
          >
            {isSoundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          {user ? (
            <button
              onClick={() => {
                playSound("click");
                logout();
              }}
              className="min-h-11 rounded-lg border border-white/15 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/[0.05] hover:text-white"
            >
              Log out
            </button>
          ) : (
            <button
              onClick={() => {
                playSound("click");
                signInWithGoogle();
              }}
              className="min-h-11 rounded-lg bg-amber-400 px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-300"
            >
              Log in
            </button>
          )}

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                playSound("click");
                setMobileMenuOpen((open) => !open);
              }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-300 transition-colors hover:bg-white/[0.05] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Menu aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div
          aria-hidden={!mobileMenuOpen}
          className={`overflow-hidden transition-[max-height,opacity] duration-200 lg:hidden ${
            mobileMenuOpen
              ? "visible max-h-28 opacity-100"
              : "invisible max-h-0 opacity-0"
          }`}
        >
          <div className="flex flex-wrap gap-2 border-t border-white/[0.08] py-3">
            {renderLinks(true)}
          </div>
        </div>
      </div>
    </nav>
  );
}
