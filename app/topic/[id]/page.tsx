import Link from 'next/link';
import { ArrowLeft, Code2 } from 'lucide-react';
import { questionsData } from '@/lib/data'; 
import QuestionTable from '@/components/QuestionTable'; 
import { getTopicGuide } from '@/lib/topicGuides';

export const instant = false;

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topicData = questionsData[id];
  const topicGuide = getTopicGuide(id);

  if (!topicData) {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-surface">
          <Code2 className="h-7 w-7 text-zinc-400" />
        </div>
        <h2 className="mb-4 text-4xl font-semibold text-white">Topic not found</h2>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-lg bg-amber-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300">
          Go back home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-4 max-w-6xl space-y-8 pb-20">
      <div className="pb-2">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" />
          All Topics
        </Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-amber-400">
              TOPIC ZONE
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              {topicData.title.replace(/^\d+\.\s*/, '')}
            </h1>
          </div>
          <p className="font-mono text-xs tabular-nums text-zinc-400">
            {topicData.questions.length} questions
          </p>
        </div>
      </div>

      <QuestionTable topicId={id} questions={topicData.questions} />

      {topicGuide && (
        <section className="space-y-5 pt-4">
          <header className="max-w-3xl">
            <p className="font-mono text-[10px] tracking-[0.14em] text-amber-400">
              TOPIC FIELD GUIDE
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {topicData.title.replace(/^\d+\.\s*/, '')} interview study guide
            </h2>
            <p className="mt-3 text-sm leading-7 text-zinc-300">
              {topicGuide.summary}
            </p>
          </header>

          <div className="grid gap-4 md:grid-cols-2">
            <article className="spatial-surface rounded-xl bg-surface p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">When to use this pattern</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-300 marker:text-amber-400">
                {topicGuide.whenToUse.map((signal) => (
                  <li key={signal}>{signal}</li>
                ))}
              </ul>
            </article>

            <article className="spatial-surface rounded-xl bg-surface p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">Core strategy</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-zinc-300 marker:font-mono marker:text-amber-400">
                {topicGuide.coreStrategy.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>

            <article className="spatial-surface rounded-xl bg-surface p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">Typical complexity</h3>
              <dl className="mt-3 space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.1em] text-zinc-500">TIME</dt>
                  <dd className="mt-1 text-zinc-300">{topicGuide.complexity.time}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.1em] text-zinc-500">SPACE</dt>
                  <dd className="mt-1 text-zinc-300">{topicGuide.complexity.space}</dd>
                </div>
              </dl>
            </article>

            <article className="spatial-surface rounded-xl bg-surface p-5 sm:p-6">
              <h3 className="text-base font-semibold text-white">Common interview mistakes</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zinc-300 marker:text-amber-400">
                {topicGuide.commonMistakes.map((mistake) => (
                  <li key={mistake}>{mistake}</li>
                ))}
              </ul>
            </article>
          </div>
        </section>
      )}
    </div>
  );
}