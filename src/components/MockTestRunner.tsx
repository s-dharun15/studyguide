'use client';

import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, PlayCircle, RotateCcw, SkipForward } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { buildYouTubeSearchUrl } from '@/lib/tn-config';

export interface MockQuestion {
  q: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface MockTestRunnerProps {
  questions: MockQuestion[];
  studentClass: number;
  subjectCode: string;
  subjectName: string;
  termCode: string;
  termLabel: string;
  difficulty: string;
  medium: string;
  onExit: () => void;
}

export default function MockTestRunner({
  questions,
  studentClass,
  subjectCode,
  subjectName,
  termCode,
  termLabel,
  difficulty,
  medium,
  onExit,
}: MockTestRunnerProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(
    Array(questions.length).fill(null)
  );
  const [secondsLeft, setSecondsLeft] = useState(questions.length * 60);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  const handleSelect = (optionIdx: number) => {
    if (submitted) return;
    const updated = [...selectedAnswers];
    updated[currentIdx] = optionIdx;
    setSelectedAnswers(updated);
  };

  const handleSubmit = async () => {
    if (submitted || saving) return;
    setSaving(true);
    setSubmitted(true);

    const score = questions.reduce((acc, q, idx) => {
      return acc + (selectedAnswers[idx] === q.correct ? 1 : 0);
    }, 0);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from('attempts').insert({
          user_id: user.id,
          subject_code: subjectCode,
          term_code: termCode,
          difficulty,
          score,
          total: questions.length,
          answers: selectedAnswers,
        });

        const todayStr = new Date().toISOString().split('T')[0];
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const { data: profile } = await supabase
          .from('profiles')
          .select('streak_count, last_active_date')
          .eq('id', user.id)
          .single();

        let nextStreak = profile?.streak_count || 1;
        if (profile?.last_active_date === todayStr) {
          nextStreak = Math.max(1, nextStreak);
        } else if (profile?.last_active_date === yesterdayStr) {
          nextStreak = nextStreak + 1;
        } else {
          nextStreak = 1;
        }

        await supabase
          .from('profiles')
          .update({
            streak_count: nextStreak,
            last_active_date: todayStr,
          })
          .eq('id', user.id);
      }
    } catch (err) {
      console.error('Failed to save attempt:', err);
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (submitted) {
    const score = questions.reduce(
      (acc, q, idx) => acc + (selectedAnswers[idx] === q.correct ? 1 : 0),
      0
    );
    const skippedCount = selectedAnswers.filter((ans) => ans === null).length;
    const wrongCount = questions.length - score - skippedCount;
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-center text-white shadow-lg">
          <div className="mb-2 text-4xl">{percentage >= 70 ? '🏆' : '💪'}</div>
          <h3 className="text-2xl font-extrabold">
            {score} / {questions.length} ({percentage}%)
          </h3>

          <div className="mt-3 flex justify-center gap-3 text-xs font-bold">
            <span className="rounded-lg bg-emerald-500/25 px-2.5 py-1">
              ✅ Correct: {score}
            </span>
            <span className="rounded-lg bg-rose-500/25 px-2.5 py-1">
              ❌ Wrong: {wrongCount}
            </span>
            <span className="rounded-lg bg-amber-500/25 px-2.5 py-1">
              ⏭️ Skipped: {skippedCount}
            </span>
          </div>

          <button
            onClick={onExit}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-600 shadow hover:bg-indigo-50"
          >
            <RotateCcw className="h-4 w-4" />
            Take Another Test
          </button>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Answer Review &amp; Explanations
          </h4>
          {questions.map((q, idx) => {
            const userAns = selectedAnswers[idx];
            const isCorrect = userAns === q.correct;
            const isSkipped = userAns === null;
            const ytUrl = buildYouTubeSearchUrl({
              studentClass,
              subjectName,
              termLabel,
              questionText: q.q,
              medium,
            });

            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {idx + 1}. {q.q}
                  </p>
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : isSkipped ? (
                    <span className="shrink-0 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                      SKIPPED
                    </span>
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Your Answer:{' '}
                  <span
                    className={
                      isCorrect
                        ? 'font-bold text-emerald-600'
                        : isSkipped
                        ? 'font-bold text-amber-600'
                        : 'font-bold text-rose-600'
                    }
                  >
                    {!isSkipped ? q.options[userAns] : 'Skipped (Not answered)'}
                  </span>
                </p>
                {!isCorrect && (
                  <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                    Correct Answer: <span className="font-bold">{q.options[q.correct]}</span>
                  </p>
                )}

                <p className="mt-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  💡 {q.explanation}
                </p>

                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Watch Topic on YouTube
                </a>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const optionLabels = ['A', 'B', 'C', 'D'];
  const hasSelectedCurrent = selectedAnswers[currentIdx] !== null;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">
          Question {currentIdx + 1} of {questions.length}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          <Clock className="h-3.5 w-3.5" />
          {formatTime(secondsLeft)}
        </span>
      </div>

      <h3 className="mb-5 text-base font-bold leading-relaxed text-slate-900 dark:text-white">
        {currentQ.q}
      </h3>

      <div className="space-y-2.5">
        {currentQ.options.map((opt, idx) => {
          const isSelected = selectedAnswers[currentIdx] === idx;
          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-sm font-medium transition ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isSelected
                    ? 'bg-indigo-600 text-white'
                                        : 'bg-white text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {optionLabels[idx]}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          disabled={currentIdx === 0}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
        >
          Previous
        </button>

        <div className="flex items-center gap-2">
          {currentIdx < questions.length - 1 ? (
            <>
              {!hasSelectedCurrent && (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  <SkipForward className="h-3.5 w-3.5" /> Skip
                </button>
              )}
              <button
                onClick={() => setCurrentIdx((i) => i + 1)}
                disabled={!hasSelectedCurrent}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Question
              </button>
            </>
          ) : (
            <button
              onClick={handleSubmit}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-700"
            >
              Submit Test 🏆
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

