'use client';

import { useState } from 'react';
import { Bookmark, FileText, X } from 'lucide-react';
import { useProgress } from '@/context/ProgressContext';
import { useSound } from '@/context/SoundContext';
import TiltCard from '@/components/TiltCard';

type Question = {
  id: number;
  title: string;
  difficulty: string;
  link: string;
};

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  Hard: 'border-rose-500/25 bg-rose-500/10 text-rose-300',
};

export default function QuestionTable({ topicId, questions }: { topicId: string, questions: Question[] }) {
  const { playSound } = useSound();
  const {
    completed,
    loading,
    notes,
    revisionIds,
    setQuestionCompleted,
    toggleRevision,
    saveNote,
    deleteNote,
  } = useProgress();
  const [noteQuestion, setNoteQuestion] = useState<Question | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const completedCount = questions.filter((question) => completed[question.id]).length;
  const completionPercentage = questions.length === 0 ? 0 : (completedCount / questions.length) * 100;
  const difficultyCounts = questions.reduce(
    (counts, question) => {
      if (question.difficulty === 'Easy') counts.Easy += 1;
      if (question.difficulty === 'Medium') counts.Medium += 1;
      if (question.difficulty === 'Hard') counts.Hard += 1;
      return counts;
    },
    { Easy: 0, Medium: 0, Hard: 0 },
  );

  const handleToggle = async (questionId: number, difficulty: string) => {
    const isCurrentlyDone = !!completed[questionId];

    if (!isCurrentlyDone) {
      if (difficulty === 'Hard') playSound('boss');
      else playSound('coin');
    } else {
      playSound('click');
    }

    await setQuestionCompleted(questionId, !isCurrentlyDone);
  };

  const openNote = (question: Question) => {
    setNoteQuestion(question);
    setNoteDraft(notes[String(question.id)] ?? '');
  };

  const handleSaveNote = async () => {
    if (!noteQuestion) return;
    if (await saveNote(noteQuestion.id, noteDraft)) setNoteQuestion(null);
  };

  const handleDeleteNote = async () => {
    if (!noteQuestion) return;
    if (await deleteNote(noteQuestion.id)) {
      setNoteDraft('');
      setNoteQuestion(null);
    }
  };

  return (
    <div data-topic-id={topicId} className="w-full">
      <TiltCard className="spatial-surface rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-500">
              COMPLETION
            </p>
            <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-white">
              {completedCount}
              <span className="text-zinc-500"> / {questions.length}</span>
              <span className="ml-2 text-sm font-normal text-zinc-400">solved</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-emerald-300">
              Easy <span className="ml-1 font-mono tabular-nums">{difficultyCounts.Easy}</span>
            </span>
            <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1.5 text-amber-300">
              Medium <span className="ml-1 font-mono tabular-nums">{difficultyCounts.Medium}</span>
            </span>
            <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-rose-300">
              Hard <span className="ml-1 font-mono tabular-nums">{difficultyCounts.Hard}</span>
            </span>
          </div>
        </div>
        <div
          className="mt-5 h-1 overflow-hidden rounded-full bg-white/[0.08]"
          role="progressbar"
          aria-label="Topic completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionPercentage}
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </TiltCard>

      <div className="spatial-surface mt-5 overflow-hidden rounded-2xl bg-surface">
        <div className="hidden justify-between border-b border-white/[0.08] bg-white/[0.02] px-6 py-4 font-mono text-[10px] tracking-[0.12em] text-zinc-500 md:flex">
          <div className="w-[8%] text-center">DONE</div>
          <div className="w-[42%]">QUESTION</div>
          <div className="w-[15%]">DIFFICULTY</div>
          <div className="w-[35%] text-right">PRACTICE</div>
        </div>
        <div className="flex flex-col divide-y divide-white/[0.06]">
          {questions.map((q, index) => {
            const isDone = !!completed[q.id];
            const isRevision = revisionIds.some((id) => String(id) === String(q.id));
            const hasNote = Boolean(notes[String(q.id)]);
            const difficultyStyle =
              DIFFICULTY_STYLES[q.difficulty] ?? 'border-white/10 bg-white/[0.04] text-zinc-400';

            return (
              <div
                key={q.id || index}
                className="group flex flex-col items-start justify-between gap-4 px-5 py-5 transition-colors hover:bg-white/[0.025] md:flex-row md:items-center md:px-6"
              >
                <div className="flex w-full justify-start md:w-[8%] md:justify-center">
                  <button
                    type="button"
                    aria-label={isDone ? `Mark ${q.title} as not completed` : `Mark ${q.title} as completed`}
                    onClick={() => handleToggle(q.id, q.difficulty)}
                    disabled={loading}
                    className="flex min-h-11 min-w-11 items-center justify-center text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDone ? (
                      <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500 text-black">
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
                          <path d="m3 8 3.2 3.2L13 4.8" />
                        </svg>
                      </span>
                    ) : (
                      <span aria-hidden="true" className="h-5 w-5 rounded-md border border-white/20 bg-white/[0.03] transition-colors group-hover:border-white/40" />
                    )}
                  </button>
                </div>

                <div className={`w-full text-sm leading-relaxed md:w-[42%] ${isDone ? 'text-zinc-500' : 'text-zinc-200'}`}>
                  <span className="mr-3 font-mono text-xs tabular-nums text-zinc-500">#{q.id || index + 1}</span>
                  {q.title}
                </div>

                <div className="w-full md:w-[15%]">
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${difficultyStyle}`}>
                    {q.difficulty}
                  </span>
                </div>

                <div className="flex w-full items-center gap-2 md:w-[35%] md:justify-end">
                  <button
                    type="button"
                    aria-label={isRevision ? `Remove ${q.title} from revision list` : `Add ${q.title} to revision list`}
                    aria-pressed={isRevision}
                    disabled={loading}
                    onClick={() => {
                      playSound('click');
                      void toggleRevision(q.id);
                    }}
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isRevision
                        ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                        : 'border-white/[0.08] text-zinc-500 hover:border-amber-400/30 hover:text-amber-300'
                    }`}
                  >
                    <Bookmark aria-hidden="true" className={`h-4 w-4 ${isRevision ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Notes for ${q.title}`}
                    disabled={loading}
                    onClick={() => {
                      playSound('click');
                      openNote(q);
                    }}
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      hasNote
                        ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                        : 'border-white/[0.08] text-zinc-500 hover:border-white/20 hover:text-zinc-200'
                    }`}
                  >
                    <FileText aria-hidden="true" className="h-4 w-4" />
                  </button>
                  {q.link && q.link !== 'nan' ? (
                    <a
                      href={q.link}
                      onClick={() => playSound('click')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-white/10 px-3 py-2 text-center text-xs font-medium text-zinc-300 transition-colors hover:border-amber-400/40 hover:bg-amber-400/5 hover:text-amber-300 md:flex-none"
                    >
                      Open question →
                    </a>
                  ) : (
                    <span className="font-mono text-xs text-zinc-500">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {noteQuestion && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="question-note-title"
            className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#111318] p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.14em] text-amber-400">
                  QUESTION NOTE
                </p>
                <h2 id="question-note-title" className="mt-2 text-lg font-semibold text-white">
                  {noteQuestion.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close note"
                onClick={() => {
                  playSound('click');
                  setNoteQuestion(null);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <label htmlFor="question-note" className="mt-5 block text-sm text-zinc-300">
              Approach and complexity
            </label>
            <textarea
              id="question-note"
              value={noteDraft}
              maxLength={500}
              onChange={(event) => setNoteDraft(event.target.value)}
              placeholder="Outline your approach, invariant, and time/space complexity..."
              className="mt-2 min-h-36 w-full resize-y rounded-xl border border-white/10 bg-[#08090C] p-3 text-sm leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-amber-400/40 focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between gap-3 text-xs text-zinc-500">
              <span>Only saved when you choose Save Note.</span>
              <span className="font-mono tabular-nums">{noteDraft.length}/500</span>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {notes[String(noteQuestion.id)] && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    void handleDeleteNote();
                  }}
                  className="mr-auto inline-flex min-h-10 items-center rounded-lg border border-rose-500/20 px-3 text-sm text-rose-300 transition-colors hover:bg-rose-500/10"
                >
                  Delete Note
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setNoteQuestion(null);
                }}
                className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm text-zinc-300 transition-colors hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  void handleSaveNote();
                }}
                disabled={loading || noteDraft.trim().length === 0}
                className="inline-flex min-h-10 items-center rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save Note
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}