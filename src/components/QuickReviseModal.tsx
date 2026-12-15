'use client';

import { useState } from 'react';
import { X, RotateCw, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { QuestionItem } from './QuestionCard';

interface QuickReviseModalProps {
  questions: QuestionItem[];
  onClose: () => void;
}

function cleanFlashcardText(raw: string) {
  return raw
    .replace(/^Class\s+\d+[^:\n]*:\s*/i, '')
    .replace(/^(Exam\s*Answer|Answer|விடை|उत्तर)\s*(\([^)]*\))?\s*:\s*/i, '')
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\?text\{([^{}]+)\}/g, '$1')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^n/g, 'ⁿ')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .trim();
}

export default function QuickReviseModal({
  questions,
  onClose,
}: QuickReviseModalProps) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!questions.length) return null;
  const current = questions[idx];

  const handleNext = () => {
    setFlipped(false);
    setIdx((prev) => (prev + 1) % questions.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setIdx((prev) => (prev - 1 + questions.length) % questions.length);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <Zap className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                5-Min Quick Revise Flashcards
              </h3>
              <p className="text-xs text-slate-500">
                Card {idx + 1} of {questions.length} • Tap card to flip
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          onClick={() => setFlipped((f) => !f)}
          className={`flex min-h-[230px] cursor-pointer flex-col justify-between rounded-2xl border-2 p-6 transition-all ${
            flipped
              ? 'border-emerald-400 bg-emerald-50/80 dark:border-emerald-700 dark:bg-emerald-950/40'
              : 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/40'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span className={flipped ? 'text-emerald-600' : 'text-indigo-600'}>
              {flipped ? '✅ Exam Answer' : `❓ Question (${current.marks}M)`}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <RotateCw className="h-3.5 w-3.5" /> Flip
            </span>
          </div>

          <p className="my-4 whitespace-pre-line text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
            {flipped
              ? cleanFlashcardText(current.answer)
              : cleanFlashcardText(current.question)}
          </p>

          <div className="text-center text-[11px] text-slate-400">
            {flipped ? 'Tap to see question again' : 'Tap anywhere on card to reveal answer'}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            onClick={handlePrev}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <button
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Next Card <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
