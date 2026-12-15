'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import BottomNav from '@/components/BottomNav';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Trophy,
  Sparkles,
  Bookmark,
  Loader2,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';

interface AttemptRow {
  id: string;
  subject_code: string;
  term_code: string;
  difficulty: string;
  score: number;
  total: number;
  created_at: string;
}

interface SavedQuestionDetail {
  id: string;
  subject_code: string;
  term_code: string;
  marks: number;
  question: string;
  answer: string;
}

export default function ProgressPage() {
  const router = useRouter();
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestionDetail[]>([]);
  const [expandedSavedId, setExpandedSavedId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProgress = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }
      setUserId(user.id);

      const { data: attemptRows } = await supabase
        .from('attempts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      // Fetch all saved question details across all subjects & terms
      const { data: savedRows } = await supabase
        .from('saved_questions')
        .select('question_id, question_bank(id, subject_code, term_code, marks, question, answer)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const formattedSaved: SavedQuestionDetail[] = (savedRows || [])
        .map((row: Record<string, unknown>) => row.question_bank as SavedQuestionDetail | null)
        .filter((item): item is SavedQuestionDetail => Boolean(item));

      setAttempts((attemptRows as AttemptRow[]) || []);
      setSavedQuestions(formattedSaved);
      setLoading(false);
    };

    loadProgress();
  }, [router]);

  const handleRemoveSaved = async (questionId: string) => {
    if (!userId) return;
    setSavedQuestions((prev) => prev.filter((q) => q.id !== questionId));
    const supabase = createClient();
    await supabase
      .from('saved_questions')
      .delete()
      .eq('user_id', userId)
      .eq('question_id', questionId);
  };

  const chartData = attempts.map((a, idx) => ({
    name: `Test ${idx + 1}`,
    percent: Math.round((a.score / a.total) * 100),
    subject: a.subject_code.toUpperCase(),
  }));

  const avgScore =
    chartData.length > 0
      ? Math.round(chartData.reduce((sum, d) => sum + d.percent, 0) / chartData.length)
      : 0;

  const lowestAttempt = [...attempts].sort(
    (a, b) => a.score / a.total - b.score / b.total
  )[0];

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-xl font-extrabold">Your Exam Progress 📊</h1>
          <p className="text-xs text-slate-500">
            Track mock test scores, weak topics &amp; all saved bookmarks
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-5 pt-5">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : (
          <>
            {/* Top Summary Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xl font-extrabold text-indigo-600">{attempts.length}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">Tests Taken</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xl font-extrabold text-emerald-600">{avgScore}%</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">Avg Score</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xl font-extrabold text-amber-500">{savedQuestions.length}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">Saved Qs</p>
              </div>
            </div>

            {/* Smart Weak-Topic Coach Tip */}
            {lowestAttempt && lowestAttempt.score / lowestAttempt.total < 0.75 && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                      AI Focus Tip 💡
                    </p>
                    <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                      Boost your{' '}
                      <span className="font-bold uppercase">{lowestAttempt.subject_code}</span> (
                      {lowestAttempt.term_code}) score — revise 2-mark &amp; 5-mark PYQs now!
                    </p>
                  </div>
                </div>
                <Link
                  href={`/subject/${lowestAttempt.subject_code}/${lowestAttempt.term_code}`}
                  className="shrink-0 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700"
                >
                  Revise
                </Link>
              </div>
            )}

            {/* Recharts Score Trend Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 text-sm font-extrabold text-slate-800 dark:text-slate-200">
                Mock Test Score Trend (%)
              </h2>

              {chartData.length === 0 ? (
                <div className="py-10 text-center">
                  <Trophy className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400">
                    No mock tests attempted yet!
                  </p>
                  <Link
                    href="/mock"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Pick a Subject to Test <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="percent"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#4f46e5' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* UNIFIED SAVED QUESTIONS HUB */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  <Bookmark className="h-3.5 w-3.5 text-amber-500" />
                  All Saved Questions ({savedQuestions.length})
                </h2>
              </div>

              {savedQuestions.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                  Bookmark any important question while studying to revise all of them right here!
                </div>
              ) : (
                savedQuestions.map((sq) => {
                  const isOpen = expandedSavedId === sq.id;
                  return (
                    <div
                      key={sq.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold uppercase text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                            {sq.subject_code}
                          </span>
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {sq.term_code}
                          </span>
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            {sq.marks}M
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(sq.id)}
                          aria-label="Remove bookmark"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {sq.question}
                      </p>

                      <button
                        type="button"
                        onClick={() => setExpandedSavedId(isOpen ? null : sq.id)}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400"
                      >
                        {isOpen ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" /> Hide Answer
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" /> View Answer
                          </>
                        )}
                      </button>

                      {isOpen && (
                        <div className="mt-2.5 whitespace-pre-line rounded-xl bg-emerald-50/70 p-3 text-xs leading-relaxed text-slate-800 dark:bg-emerald-950/30 dark:text-slate-200">
                          {sq.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </section>

            {/* Recent Attempts List */}
            {attempts.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Recent Mock Test History
                </h2>
                {[...attempts].reverse().map((att) => {
                  const pct = Math.round((att.score / att.total) * 100);
                  return (
                    <div
                      key={att.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <p className="text-sm font-bold uppercase text-slate-900 dark:text-white">
                          {att.subject_code} •{' '}
                          <span className="text-xs font-semibold text-indigo-600">
                            {att.term_code}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {att.difficulty} • {new Date(att.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`rounded-xl px-3 py-1 text-xs font-extrabold ${
                          pct >= 70
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {att.score}/{att.total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

