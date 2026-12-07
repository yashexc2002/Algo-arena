export default function PrivacyPage() {
  return (
    <article className="spatial-surface mx-auto max-w-4xl space-y-8 rounded-2xl bg-surface p-6 pb-16 sm:p-8">
      <header className="border-b border-white/[0.08] pb-7">
        <p className="mb-3 font-mono text-[10px] tracking-[0.12em] text-zinc-500">Privacy / Data use</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">Privacy policy</h1>
        <p className="mt-4 font-mono text-xs text-zinc-500">Last updated: November 2026</p>
      </header>

      <div className="max-w-[68ch] space-y-7 text-sm leading-7 text-zinc-300">
        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">01 / Information we collect</h2>
          <p>
            Algo Arena collects the information needed to provide a personal DSA tracking
            experience. This may include your name, email address, profile image, and account
            identifier when you sign in. We also store the questions you mark as complete and
            related progress data.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">02 / How we use information</h2>
          <p>
            Your information is used to authenticate your account, save your learning progress,
            display your profile, and improve the reliability of the tracker. We do not sell your
            personal information or use it for unrelated advertising.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">03 / Data storage and security</h2>
          <p>
            Account and progress data are stored using third-party infrastructure configured for
            the application. We take reasonable steps to protect this data, but no online service
            can guarantee absolute security.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">04 / Your choices</h2>
          <p>
            You may stop using Algo Arena at any time. To ask about accessing, correcting, or
            deleting account information, contact the project team using the details on the
            Contact Us page.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">05 / Policy updates</h2>
          <p>
            This policy may be updated as Algo Arena evolves. Material changes will be reflected
            on this page with an updated revision date.
          </p>
        </section>
      </div>
    </article>
  );
}
