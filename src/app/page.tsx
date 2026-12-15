import Link from 'next/link';
import { BookOpen, FileCheck2, PlayCircle, Sparkles, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const classes = Array.from({ length: 7 }, (_, i) => i + 6);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#312e81] shadow-md">
            <svg width="26" height="26" viewBox="0 0 64 64" fill="none">
              <path
                d="M32 4.5L34.6 12.6L42.7 15.2L34.6 17.8L32 25.9L29.4 17.8L21.3 15.2L29.4 12.6L32 4.5Z"
                fill="#f59e0b"
              />
              <path
                d="M10 31C10 29.3 11.4 28 13.1 28C19.5 28.4 25.6 30.6 30.5 34.2V55C25.5 51.6 19.4 49.6 13 49.2C11.3 49.1 10 47.7 10 46V31Z"
                fill="#ffffff"
              />
              <path
                d="M54 31C54 29.3 52.6 28 50.9 28C44.5 28.4 38.4 30.6 33.5 34.2V55C38.5 51.6 44.6 49.6 51 49.2C52.7 49.1 54 47.7 54 46V31Z"
                fill="#e0e7ff"
              />
            </svg>
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight">
              Study<span className="text-indigo-600 dark:text-indigo-400">Guide</span>
            </span>
            <p className="text-[11px] text-slate-500">TN State Board &amp; CBSE Companion</p>
          </div>
        </div>

        <Link
          href="/login"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Login / Start
        </Link>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-5xl px-5 pt-8 pb-20 text-center">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          100% Free for TN State Board &amp; CBSE Students (Class 6 – 12)
        </div>

        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Ace Every Exam with{' '}
          <span className="text-indigo-600 dark:text-indigo-400">
            PYQ Questions &amp; AI Mock Tests
          </span>{' '}
          🏆
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Pick your Board (TN State Board or CBSE), Class, Subject &amp; Exam to get
          exam-ready 1m, 2m &amp; 5m answers, instant mock tests, printable papers, and
          YouTube explanations!
        </p>

        {/* Quick Class Selector */}
        <div className="mt-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Select Your Class to Begin 👇
          </p>
          <div className="mx-auto flex max-w-lg flex-wrap justify-center gap-2.5">
            {classes.map((cls) => (
              <Link
                key={cls}
                href={`/login?class=${cls}`}
                className="flex h-12 w-14 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-indigo-500"
              >
                <span className="text-sm">{cls}th</span>
                <span className="text-[9px] font-medium text-slate-400">Std</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
          >
            Get Started Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 3 Core Feature Cards */}
        <div className="mt-14 grid gap-4 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="font-bold">PYQ-Style Important Q&amp;A</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Exam-wise 1m, 2m &amp; 5m important questions with step-by-step simple explanations
              and 5-minute Quick Revise flashcards.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <h3 className="font-bold">Timed MCQ Mock Tests</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Practice 10, 20, or 30 syllabus MCQs with instant scorecard, detailed solutions,
              and progress chart tracking.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
              <PlayCircle className="h-5 w-5" />
            </div>
            <h3 className="font-bold">1-Tap YouTube &amp; Textbooks</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Watch instant topic explanations on YouTube, download printable model papers, and
              open official TN &amp; NCERT textbooks.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
