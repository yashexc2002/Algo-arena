export default function TermsPage() {
  return (
    <article className="spatial-surface mx-auto max-w-4xl space-y-8 rounded-2xl bg-surface p-6 pb-16 sm:p-8">
      <header className="border-b border-white/[0.08] pb-7">
        <p className="mb-3 font-mono text-[10px] tracking-[0.12em] text-zinc-500">Terms / Use of the card</p>
        <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-4 font-mono text-xs text-zinc-500">Last updated: November 2026</p>
      </header>

      <div className="max-w-[68ch] space-y-7 text-sm leading-7 text-zinc-300">
        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">01 / Acceptance</h2>
          <p>
            By accessing Algo Arena, you agree to use the service responsibly and to follow these
            terms. If you do not agree, please do not use the application.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">02 / Using the tracker</h2>
          <p>
            Algo Arena is a learning and progress-tracking tool. You are responsible for keeping
            your sign-in details secure and for activity performed through your account. Do not
            attempt to disrupt the service, bypass access controls, or misuse another person&apos;s
            account.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">03 / Content and ownership</h2>
          <p>
            The Algo Arena interface, branding, and original code are provided by the project
            team. Third-party problem statements and related marks remain with their respective
            owners, as described in the Disclaimer.
          </p>
        </section>

        <section className="border-b border-white/[0.08] pb-6">
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">04 / Availability</h2>
          <p>
            We aim to keep the tracker available and accurate, but features may change, be
            interrupted, or contain errors. The service is provided on an &quot;as available&quot;
            basis without a promise of uninterrupted operation.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-mono text-[10px] tracking-[0.12em] text-zinc-500">05 / Changes</h2>
          <p>
            We may revise these terms as the project grows. Continued use of Algo Arena after
            changes are posted means you accept the revised terms.
          </p>
        </section>
      </div>
    </article>
  );
}
