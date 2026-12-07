export default function DisclaimerPage() {
  return (
    <article className="spatial-surface mx-auto max-w-4xl space-y-8 rounded-2xl bg-surface p-6 pb-16 sm:p-8">
      <header className="border-b border-white/[0.08] pb-7">
        <p className="mb-3 font-mono text-[10px] tracking-[0.12em] text-zinc-500">Notice / Third-party content</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">Disclaimer</h1>
        <p className="mt-4 text-sm text-zinc-400">Please read before training</p>
      </header>

      <div className="max-w-[68ch] space-y-7 text-sm leading-7 text-zinc-300">
        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">01 / Third-party questions</h2>
          <p>
            Some questions referenced or displayed by Algo Arena originate from LeetCode. These
            questions, problem statements, examples, names, and related materials are the
            third-party property of LeetCode and their respective rights holders.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">02 / No affiliation</h2>
          <p>
            Algo Arena is an independent educational tracking tool. It is not affiliated with,
            sponsored by, or endorsed by LeetCode. LeetCode is a trademark of its respective
            owner.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">03 / Educational purpose</h2>
          <p>
            Algo Arena is intended to help learners organize practice and monitor completion. It
            does not claim ownership of third-party content and should not be treated as an
            official source for that content.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">04 / Rights and requests</h2>
          <p>
            All third-party rights remain with their respective owners. If you believe content is
            presented in a way that requires correction, please contact the project team through
            the Contact Us page.
          </p>
        </section>
      </div>
    </article>
  );
}
