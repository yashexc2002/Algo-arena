export default function AboutPage() {
  return (
    <article className="spatial-surface mx-auto max-w-4xl space-y-8 rounded-2xl bg-surface p-6 pb-16 sm:p-8">
      <header className="border-b border-white/[0.08] pb-7">
        <p className="mb-3 font-mono text-[10px] tracking-[0.12em] text-zinc-500">About / Algo Arena</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">About Algo Arena</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
          A simple training ground for consistent Data Structures and Algorithms practice.
        </p>
      </header>

      <div className="max-w-[68ch] space-y-7 text-sm leading-7 text-zinc-300">
        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">01 / The practice card</h2>
          <p>
            Algo Arena turns DSA practice into a clear, repeatable routine. Instead of losing
            track of what you have solved, use topic-based zones to see your progress and choose
            your next challenge.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">02 / How it works</h2>
          <p>
            Explore topics, open a question, and mark completed challenges as you learn. Your
            progress is tied to your account so your training record can stay with you between
            sessions.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">03 / Built for learning</h2>
          <p>
            The tool is designed to support deliberate practice, not replace it. Read the
            problem, reason about a solution, write code, and use the tracker to maintain
            momentum over time.
          </p>
        </section>

        <section className="border-t border-white/[0.08] pt-5">
          <p className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">Training status: active</p>
          <p className="font-semibold text-zinc-100">
            Pick a zone. Solve one problem. Return stronger.
          </p>
        </section>
      </div>
    </article>
  );
}
