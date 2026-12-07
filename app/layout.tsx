import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { ProgressProvider } from "@/context/ProgressContext";
import { SoundProvider } from "@/context/SoundContext";

const uiFont = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ALGO ARENA",
  description: "Level up your Data Structures and Algorithms",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${uiFont.variable} ${monoFont.variable}`}>
      <head>
        <meta name="google-adsense-account" content="ca-pub-1296094824779726" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1296094824779726"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-body antialiased">
        <AuthProvider>
          <SoundProvider>
            <ProgressProvider>
              <Navbar />
              <main className="relative z-10 mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8">
                {children}
              </main>
              <footer className="relative z-10 mx-auto mt-16 max-w-[1100px] border-t border-white/10 px-4 pt-10 pb-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3">
                  <section>
                    <Link href="/" className="font-mono text-sm font-semibold tracking-[0.14em] text-white">
                      ALGO <span className="text-amber-400">ARENA</span>
                    </Link>
                    <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
                      A focused space to practice data structures and algorithms, one pattern at a time.
                    </p>
                    <p className="mt-5 font-mono text-[10px] text-zinc-500">
                      © Algo Arena
                    </p>
                  </section>

                  <nav aria-label="Quick links">
                    <h2 className="mb-3 font-mono text-[10px] tracking-[0.14em] text-zinc-500">
                      QUICK LINKS
                    </h2>
                    <ul className="space-y-1 text-sm text-zinc-400">
                      <li><Link href="/#zones" className="inline-flex min-h-9 items-center transition-colors hover:text-white">World Map</Link></li>
                      <li><Link href="/pattern-detector" className="inline-flex min-h-9 items-center transition-colors hover:text-white">AI Pattern Detector</Link></li>
                      <li><Link href="/pattern-blitz" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Pattern Blitz</Link></li>
                      <li><Link href="/mock-interview" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Mock Interview</Link></li>
                      <li><Link href="/cheatsheet" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Complexity Cheatsheet</Link></li>
                      <li><Link href="/about" className="inline-flex min-h-9 items-center transition-colors hover:text-white">About Us</Link></li>
                      <li><Link href="/contact" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Contact Us</Link></li>
                    </ul>
                  </nav>

                  <nav aria-label="Legal links">
                    <h2 className="mb-3 font-mono text-[10px] tracking-[0.14em] text-zinc-500">
                      LEGAL
                    </h2>
                    <ul className="space-y-1 text-sm text-zinc-400">
                      <li><Link href="/privacy" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Privacy Policy</Link></li>
                      <li><Link href="/terms" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Terms of Service</Link></li>
                      <li><Link href="/disclaimer" className="inline-flex min-h-9 items-center transition-colors hover:text-white">Disclaimer</Link></li>
                    </ul>
                  </nav>
                </div>

                <p className="mt-10 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-zinc-500">
                  Disclaimer: Some questions are sourced from LeetCode for educational purposes.
                  LeetCode is a trademark of its respective owner. This project is not affiliated
                  with or endorsed by LeetCode, and all rights belong to their respective owners.
                </p>
              </footer>
            </ProgressProvider>
          </SoundProvider>
        </AuthProvider>
      </body>
    </html>
  );
}