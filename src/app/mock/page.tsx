'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { EXAM_TERMS, CBSE_EXAM_TERMS } from '@/lib/tn-config';
import MockTestRunner, { MockQuestion } from '@/components/MockTestRunner';
import BottomNav from '@/components/BottomNav';
import { FileCheck2, Loader2 } from 'lucide-react';

interface SubjectOption {
  code: string;
  name: string;
  icon: string;
}

export default function QuickMockPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<{
    board: string;
    class: number;
    stream: string | null;
    medium: string;
  } | null>(null);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('halfyearly');
  const [mockCount, setMockCount] = useState<10 | 20 | 30>(10);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');

  const [loadingPage, setLoadingPage] = useState(true);
  const [loadingTest, setLoadingTest] = useState(false);
  const [questions, setQuestions] = useState<MockQuestion[] | null>(null);

  useEffect(() => {
    const init = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('board, class, stream, medium')
        .eq('id', user.id)
        .maybeSingle();

      if (!prof) {
        router.push('/onboarding');
        return;
      }
      const userBoard = prof.board || 'TN';
      setProfile({ ...prof, board: userBoard });

      let query = supabase
        .from('subjects')
        .select('code, name, icon')
        .eq('board', userBoard)
        .eq('class', prof.class)
        .order('name');

      if (prof.class >= 11 && prof.stream) {
        query = query.eq('stream', prof.stream);
      } else {
        query = query.is('stream', null);
      }

      const { data: subjList } = await query;
      const list = (subjList as SubjectOption[]) || [];
      setSubjects(list);
      if (list.length > 0) setSelectedSubject(list[0].code);
      setLoadingPage(false);
    };

    init();
  }, [router]);

  const activeTerms = profile?.board === 'CBSE' ? CBSE_EXAM_TERMS : EXAM_TERMS;
  const currentSubjectObj = subjects.find((s) => s.code === selectedSubject);
  const currentTermObj = activeTerms.find((t) => t.code === selectedTerm);

  const handleStart = async () => {
    if (!profile || !selectedSubject) return;
    setLoadingTest(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mock',
          board: profile.board,
          studentClass: profile.class,
          subjectCode: selectedSubject,
          subjectName: currentSubjectObj?.name || selectedSubject.toUpperCase(),
          termCode: selectedTerm,
          termLabel: currentTermObj?.label || selectedTerm,
          medium: profile.board === 'CBSE' ? 'English' : profile.medium,
          count: mockCount,
          difficulty,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.questions)) {
        setQuestions(data.questions);
      }
    } catch (err) {
      console.error('Failed to generate mock test', err);
    } finally {
      setLoadingTest(false);
    }
  };

  const mockLengths = Array.of<10 | 20 | 30>(10, 20, 30);
  const mockDifficulties = Array.of<'Easy' | 'Medium' | 'Hard'>('Easy', 'Medium', 'Hard');

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-xl font-extrabold">
            {profile?.board === 'CBSE' ? 'CBSE NCERT' : 'TN State Board'} Mock Test Arena 🧪
          </h1>
          <p className="text-xs text-slate-500">
            Pick any Class {profile?.class} subject &amp; exam term to start immediately
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-5">
        {loadingPage ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : questions && profile ? (
          <MockTestRunner
            questions={questions}
            studentClass={profile.class}
            subjectCode={selectedSubject}
            subjectName={currentSubjectObj?.name || selectedSubject}
            termCode={selectedTerm}
            termLabel={currentTermObj?.label || selectedTerm}
            difficulty={difficulty}
            medium={profile.board === 'CBSE' ? 'English' : profile.medium}
            onExit={() => setQuestions(null)}
          />
        ) : (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold">Configure Your Mock Test 🎯</h2>
                <p className="text-xs text-slate-500">
                  1 minute per question • Auto-saved to your Progress chart
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Select Subject
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {subjects.map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => setSelectedSubject(s.code)}
                    className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-extrabold transition ${
                      selectedSubject === s.code
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <span>{s.icon}</span>
                    <span className="truncate">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Select Exam Term
              </label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              >
                {activeTerms.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Number of Questions
              </label>
              <div className="grid grid-cols-3 gap-2">
                {mockLengths.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMockCount(n)}
                    className={`rounded-xl border-2 py-2.5 text-xs font-extrabold transition ${
                      mockCount === n
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {n} Questions
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {mockDifficulties.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`rounded-xl border-2 py-2.5 text-xs font-extrabold transition ${
                      difficulty === diff
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleStart}
              disabled={loadingTest}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loadingTest ? (
                                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Preparing {mockCount} MCQs...
                </>
              ) : (
                `Start ${mockCount}-Question Mock Test 🚀`
              )}
            </button>
          </div>
        )}
      </main>

      <BottomNav board={profile?.board} />
    </div>
  );
}

