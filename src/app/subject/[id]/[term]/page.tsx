'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  EXAM_TERMS,
  buildYouTubeSearchUrl,
  getTextbookUrlForClass,
} from '@/lib/tn-config';
import QuestionCard, { QuestionItem } from '@/components/QuestionCard';
import QuickReviseModal from '@/components/QuickReviseModal';
import MockTestRunner, { MockQuestion } from '@/components/MockTestRunner';
import QuestionPaperModal, { ExamPaperData } from '@/components/QuestionPaperModal';
import BottomNav from '@/components/BottomNav';
import {
  ArrowLeft,
  Sparkles,
  Zap,
  BookOpen,
  ExternalLink,
  FileCheck2,
  Bookmark,
  Loader2,
  PlayCircle,
  FileText,
  Download,
} from 'lucide-react';

type HubTab = 'questions' | 'books' | 'mock' | 'saved';

export default function StudyHubPage() {
  const params = useParams();
  const router = useRouter();
  const subjectCode = String(params.id || '');
  const termCode = String(params.term || '');

  const [activeTab, setActiveTab] = useState<HubTab>('questions');
  const [marksFilter, setMarksFilter] = useState<number | 'all'>('all');
  const [genMarks, setGenMarks] = useState<1 | 2 | 5>(2);

  const [profile, setProfile] = useState<{
    id: string;
    class: number;
    medium: string;
  } | null>(null);
  const [subjectName, setSubjectName] = useState(subjectCode.toUpperCase());

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loadingPage, setLoadingPage] = useState(true);
  const [generatingQs, setGeneratingQs] = useState(false);
  const [showQuickRevise, setShowQuickRevise] = useState(false);

  const [mockCount, setMockCount] = useState<10 | 20 | 30>(10);
  const [mockDifficulty, setMockDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [mockQuestions, setMockQuestions] = useState<MockQuestion[] | null>(null);
  const [loadingMock, setLoadingMock] = useState(false);

  // Question Paper Modal State
  const [activePaper, setActivePaper] = useState<ExamPaperData | null>(null);
  const [loadingPaperKey, setLoadingPaperKey] = useState<string | null>(null);

  const termObj = EXAM_TERMS.find((t) => t.code === termCode);
  const termLabel = termObj?.label || termCode.toUpperCase();

  const generateMoreQuestions = useCallback(
    async (
      cls: number,
      subjCode: string,
      subjName: string,
      tCode: string,
      tLabel: string,
      med: string,
      targetMarks: number,
      count = 5
    ) => {
      setGeneratingQs(true);
      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'questions',
            studentClass: cls,
            subjectCode: subjCode,
            subjectName: subjName,
            termCode: tCode,
            termLabel: tLabel,
            medium: med,
            marks: targetMarks,
            count,
          }),
        });
        const data = await res.json();
        if (Array.isArray(data.questions)) {
          setQuestions((prev) => [...data.questions, ...prev]);
        }
      } catch (err) {
        console.error('Failed to generate questions', err);
      } finally {
        setGeneratingQs(false);
      }
    },
    []
  );

  useEffect(() => {
    const loadHub = async () => {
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
        .select('id, class, medium')
        .eq('id', user.id)
        .maybeSingle();

      if (!prof) {
        router.push('/onboarding');
        return;
      }
      setProfile(prof);

      const { data: subj } = await supabase
        .from('subjects')
        .select('name')
        .eq('class', prof.class)
        .eq('code', subjectCode)
        .limit(1)
        .maybeSingle();

      const resolvedSubjName = subj?.name || subjectCode.toUpperCase();
      setSubjectName(resolvedSubjName);

      const { data: existingQs } = await supabase
        .from('question_bank')
        .select('*')
        .eq('class', prof.class)
        .eq('subject_code', subjectCode)
        .eq('term_code', termCode)
        .eq('medium', prof.medium)
        .order('created_at', { ascending: false });

      const { data: savedRows } = await supabase
        .from('saved_questions')
        .select('question_id')
        .eq('user_id', user.id);

      setSavedIds(new Set((savedRows || []).map((r) => r.question_id)));
      setLoadingPage(false);

      if (existingQs && existingQs.length > 0) {
        setQuestions(existingQs as QuestionItem[]);
      } else {
        await generateMoreQuestions(
          prof.class,
          subjectCode,
          resolvedSubjName,
          termCode,
          termLabel,
          prof.medium,
          2,
          5
        );
      }
    };

    loadHub();
  }, [router, subjectCode, termCode, termLabel, generateMoreQuestions]);

  const handleToggleSave = async (questionId: string) => {
    if (!profile) return;
    const supabase = createClient();
    const alreadySaved = savedIds.has(questionId);

    const updated = new Set(savedIds);
    if (alreadySaved) {
      updated.delete(questionId);
      setSavedIds(updated);
      await supabase
        .from('saved_questions')
        .delete()
        .eq('user_id', profile.id)
        .eq('question_id', questionId);
    } else {
      updated.add(questionId);
      setSavedIds(updated);
      await supabase.from('saved_questions').insert({
        user_id: profile.id,
        question_id: questionId,
      });
    }
  };

  const handleStartMockTest = async () => {
    if (!profile) return;
    setLoadingMock(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'mock',
          studentClass: profile.class,
          subjectCode,
          subjectName,
          termCode,
          termLabel,
          medium: profile.medium,
          count: mockCount,
          difficulty: mockDifficulty,
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.questions)) {
        setMockQuestions(data.questions);
      }
    } catch (err) {
      console.error('Failed to start mock test', err);
    } finally {
      setLoadingMock(false);
    }
  };

   const handleOpenPaper = async (paperType: 'repeated' | 'pyq_year', yearLabel: string) => {
    if (!profile) return;
    const key = `${paperType}-${yearLabel}`;
    setLoadingPaperKey(key);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'paper',
          board: 'TN', // use 'CBSE' in src/app/cbse/subject/[id]/[term]/page.tsx
          studentClass: profile.class,
          subjectCode,
          subjectName,
          termCode,
          termLabel,
          medium: profile.medium,
          paperType,
          yearLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.paper) {
        alert(data.error || 'Could not load paper right now. Please tap Download again!');
        return;
      }
      setActivePaper(data.paper);
    } catch {
      alert('Network hiccup while building the paper. Please tap Download again!');
    } finally {
      setLoadingPaperKey(null);
    }
  };


  const filteredQuestions =
    marksFilter === 'all'
      ? questions
      : questions.filter((q) => q.marks === marksFilter);

  const savedQuestionsList = questions.filter((q) => savedIds.has(q.id));
  const classTextbookUrl = getTextbookUrlForClass(profile?.class || 10);
  const fullChapterYtUrl = buildYouTubeSearchUrl({
    studentClass: profile?.class || 10,
    subjectName,
    termLabel,
    questionText: 'full chapter revision',
    medium: profile?.medium,
  });

  const mockLengths = Array.of<10 | 20 | 30>(10, 20, 30);
  const mockDifficulties = Array.of<'Easy' | 'Medium' | 'Hard'>('Easy', 'Medium', 'Hard');
  const pyqYears = ['2025', '2024', '2023', '2022', '2020'];
    return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 pt-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl">
          <Link
            href={`/subject/${subjectCode}`}
            className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Change Exam Term
          </Link>

          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-extrabold sm:text-xl">
                Class {profile?.class} {subjectName}
              </h1>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {termLabel} • {profile?.medium} Medium
              </p>
            </div>

            {questions.length > 0 && activeTab === 'questions' && (
              <button
                onClick={() => setShowQuickRevise(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600"
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                Quick Revise
              </button>
            )}
          </div>

          <div className="mt-4 flex gap-1 overflow-x-auto">
            {(
              [
                { id: 'questions', label: 'Important Qs' },
                { id: 'books', label: 'Papers & Books' },
                { id: 'mock', label: 'Mock Test' },
                { id: 'saved', label: `Saved (${savedQuestionsList.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pt-5">
        {loadingPage ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="mb-2 h-7 w-7 animate-spin text-indigo-600" />
            <p className="text-sm font-medium">Loading your study hub...</p>
          </div>
        ) : (
          <>
            {activeTab === 'questions' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-1.5">
                    {(['all', 1, 2, 5] as const).map((m) => (
                      <button
                        key={String(m)}
                        onClick={() => setMarksFilter(m)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          marksFilter === m
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {m === 'all' ? 'All' : `${m}m`}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      value={genMarks}
                      onChange={(e) => setGenMarks(Number(e.target.value) as 1 | 2 | 5)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value={1}>1-Mark</option>
                      <option value={2}>2-Mark</option>
                      <option value={5}>5-Mark</option>
                    </select>

                    <button
                      onClick={() =>
                        profile &&
                        generateMoreQuestions(
                          profile.class,
                          subjectCode,
                          subjectName,
                          termCode,
                          termLabel,
                          profile.medium,
                          genMarks,
                          5
                        )
                      }
                      disabled={generatingQs}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {generatingQs ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      +5 PYQs
                    </button>
                  </div>
                </div>

                {generatingQs && questions.length === 0 ? (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-8 text-center dark:border-indigo-900 dark:bg-indigo-950/30">
                    <Loader2 className="mx-auto mb-2 h-7 w-7 animate-spin text-indigo-600" />
                    <p className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
                      Preparing TN PYQ-style questions for {subjectName} ({termLabel})...
                    </p>
                    <p className="mt-1 text-xs text-indigo-600 dark:text-indigo-400">
                      Cached automatically so future visits load instantly! ⚡
                    </p>
                  </div>
                ) : filteredQuestions.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                      No {marksFilter}-mark questions yet. Select {marksFilter}-Mark above and click{' '}
                      <span className="font-bold text-indigo-600">+5 PYQs</span>!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {filteredQuestions.map((q, idx) => (
                      <QuestionCard
                        key={q.id}
                        item={q}
                        index={idx}
                        subjectName={subjectName}
                        termLabel={termLabel}
                        isSaved={savedIds.has(q.id)}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'books' && (
              <div className="space-y-4">
                {/* 1. DOWNLOAD REPEATED QUESTIONS MODEL PAPER */}
                <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm dark:border-amber-800 dark:from-amber-950/30 dark:to-slate-900">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                    <FileText className="h-6 w-6" />
                  </div>
                  <h2 className="text-base font-extrabold">
                    Most Repeated Questions — Model Paper 🔥
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Complete TN State Board exam paper formatted with the most frequently repeated
                    1m, 2m &amp; 5m questions for Class {profile?.class} {subjectName} ({termLabel}).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenPaper('repeated', 'Most Repeated Model Paper')}
                    disabled={loadingPaperKey === 'repeated-Most Repeated Model Paper'}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow hover:bg-amber-600 disabled:opacity-60"
                  >
                    {loadingPaperKey === 'repeated-Most Repeated Model Paper' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Building Model Question Paper...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        View &amp; Download Repeated Questions Paper
                      </>
                    )}
                  </button>
                </div>

                {/* 2. 5 SAMPLE PYQ PAPERS WITH YEARS */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-extrabold">
                    5 Past Year Question Papers (2020 – 2025) 📄
                  </h2>
                  <p className="mt-1 mb-4 text-xs text-slate-500">
                    Tap any year below to open the full exam paper and save as PDF!
                  </p>

                  <div className="space-y-2.5">
                    {pyqYears.map((yr) => {
                                              const key = `pyq_year-${yr}`;
                      const isLoadingThis = loadingPaperKey === key;
                      return (
                        <div
                          key={yr}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {yr} — {termLabel} Question Paper
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Class {profile?.class} {subjectName} ({profile?.medium} Medium)
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenPaper('pyq_year', yr)}
                            disabled={loadingPaperKey !== null}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            {isLoadingThis ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Download className="h-3.5 w-3.5" />
                            )}
                            {isLoadingThis ? 'Loading...' : 'Download'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. OFFICIAL TEXTBOOK & YOUTUBE */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <h2 className="text-base font-extrabold">
                    Class {profile?.class} Samacheer Kalvi Textbook PDFs
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Opens the direct Class {profile?.class} ({profile?.medium} Medium) textbook
                    page where you can download {subjectName} Term 1, 2 &amp; 3 PDFs!
                  </p>
                  <a
                    href={classTextbookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Download Class {profile?.class} {subjectName} Book PDF{' '}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950">
                    <PlayCircle className="h-6 w-6" />
                  </div>
                  <h2 className="text-base font-extrabold">One-Shot YouTube Chapter Revision</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Watch complete video lessons and question paper discussions for Class{' '}
                    {profile?.class} {subjectName} ({termLabel}).
                  </p>
                  <a
                    href={fullChapterYtUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Watch Full Revision on YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'mock' && (
              <div>
                {mockQuestions && profile ? (
                  <MockTestRunner
                    questions={mockQuestions}
                    studentClass={profile.class}
                    subjectCode={subjectCode}
                    subjectName={subjectName}
                    termCode={termCode}
                    termLabel={termLabel}
                    difficulty={mockDifficulty}
                    medium={profile.medium}
                    onExit={() => setMockQuestions(null)}
                  />
                ) : (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                        <FileCheck2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold">
                          Start {termLabel} MCQ Mock Test 🎯
                        </h2>
                        <p className="text-xs text-slate-500">
                          1 minute per question • Instant scorecard &amp; answer explanations
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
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
                              onClick={() => setMockDifficulty(diff)}
                              className={`rounded-xl border-2 py-2.5 text-xs font-extrabold transition ${
                                mockDifficulty === diff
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
                        onClick={handleStartMockTest}
                        disabled={loadingMock}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {loadingMock ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Preparing {mockCount} TN Syllabus MCQs...
                          </>
                        ) : (
                          `Start ${mockCount}-Question Mock Test 🚀`
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="space-y-3.5">
                {savedQuestionsList.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                    <Bookmark className="mx-auto mb-2 h-7 w-7 text-slate-400" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      No saved questions for {termLabel} yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Tap the bookmark icon on any Important Question to save it here for quick
                      exam revision!
                    </p>
                  </div>
                ) : (
                  savedQuestionsList.map((q, idx) => (
                                        <QuestionCard
                      key={q.id}
                      item={q}
                      index={idx}
                      subjectName={subjectName}
                      termLabel={termLabel}
                      isSaved={true}
                      onToggleSave={handleToggleSave}
                    />
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>

      {showQuickRevise && (
        <QuickReviseModal
          questions={questions}
          onClose={() => setShowQuickRevise(false)}
        />
      )}
            {loadingPaperKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-indigo-600" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Building Your Full Exam Paper 📄
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Compiling 1-mark, 2-mark, 5-mark &amp; detailed questions aligned to official board pattern (~5–8 sec)...
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full w-3/4 animate-pulse rounded-full bg-indigo-600" />
            </div>
          </div>
        </div>
      )}


      {activePaper && profile && (
        <QuestionPaperModal
          paper={activePaper}
          studentClass={profile.class}
          subjectName={subjectName}
          termLabel={termLabel}
          medium={profile.medium}
          onClose={() => setActivePaper(null)}
        />
      )}

      <BottomNav />
    </div>
  );
}



