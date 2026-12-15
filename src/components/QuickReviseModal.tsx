'use client';

import { useState } from 'react';
import { X, RotateCw, CheckCircle2, RefreshCcw, Zap } from 'lucide-react';
import { QuestionItem } from './QuestionCard';

interface QuickReviseModalProps {
  questions: QuestionItem[];
  onClose: () => void;
}

export default function QuickReviseModal({
  questions,
  onClose,
}: QuickReviseModalProps) {
  const shortQuestions = questions.filter((q) => q.marks === 1 || q.marks === 2);
  const deck = shortQuestions.length > 0 ? shortQuestions : questions;

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState(0);

  if (deck.length === 0) return null;

  const current = deck[index];
  const isFinished = index >= deck.length;

  const handleNext = (knewIt: boolean) => {
    if (knewIt) setMastered((m) => m + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-400">
            <Zap className="h-4 w-4 fill-current" />
            <span>Quick Revise Flashcards</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isFinished ? (
          <div className="py-8 text-center">
            <div className="mb-3 text-4xl">🏆</div>
            <h3 className="mb-1 text-xl font-bold text-slate-900 dark:text-white">
              Quick Revision Complete!
            </h3>
            <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
              You mastered <span className="font-bold text-emerald-600">{mastered}</span> out of{' '}
              <span className="font-bold">{deck.length}</span> flashcards!
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => {
                  setIndex(0);
                  setMastered(0);
                  setFlipped(false);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Restart Deck
              </button>
              <button
                onClick={onClose}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Progress Bar */}
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>
                Card {index + 1} of {deck.length}
              </span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                {current.marks} Mark{current.marks > 1 ? 's' : ''}
              </span>
            </div>

            {/* Tap-to-Flip Flashcard */}
            <div
              onClick={() => setFlipped((f) => !f)}
              className="flex min-h-[220px] cursor-pointer flex-col justify-between rounded-2xl border-2 border-indigo-100 bg-slate-50 p-5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {flipped ? '✅ Exam Answer' : '❓ Question (Tap card to flip)'}
              </div>

              <p className="my-4 whitespace-pre-line text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                {flipped ? current.answer : current.question}
              </p>

              <div className="flex items-center justify-end gap-1 text-xs font-medium text-slate-400">
                <RotateCw className="h-3.5 w-3.5" />
                <span>{flipped ? 'Show Question' : 'Flip for Answer'}</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => handleNext(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <RefreshCcw className="h-4 w-4" />
                Revise Again
              </button>
              <button
                onClick={() => handleNext(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Got It!
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
