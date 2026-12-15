import Link from 'next/link';
import { BookOpen, Sparkles, CheckCircle2, PlayCircle, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const classes = Array.from({ length: 7 }, (_, i) => i + 6);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 py-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-extrabold text-white shadow-md">
            SB
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              StateBoard<span className="text-indigo-600">Guide</span>
            </span>
            <p className="text-[11px] font-medium text-slate-500">TN Samacheer Kalvi Companion</p>
          </div>


        <Link
          href="/login"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Login / Start
        </Link>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-8 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          100% Free for Tamil Nadu State Board Students (Class 6 – 12)
        </div>

        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Ace Every TN Exam with{' '}
          <span className="text-indigo-600">PYQ Questions & AI Mock Tests</span> 🏆
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Pick your Class, Subject &amp; Exam (1st Midterm → Quarterly → Half Yearly → Annual) to get
          exam-ready 1m, 2m &amp; 5m answers, instant mock tests, and YouTube explanations!
        </p>

        {/* Quick Class Selector */}
        <div className="mt-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Select Your Class to Begin 👇
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {classes.map((cls) => (
              <Link
                key={cls}
                href={`/login?class=${cls}`}
                className="flex h-14 w-16 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white font-bold shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
              >
                <span className="text-lg leading-none">{cls}th</span>
                <span className="mt-0.5 text-[10px] font-medium text-slate-400">Std</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Primary CTA */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
          >
            Get Started Free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>

        {/* 3 Feature Cards */}
        <div className="mt-14 grid gap-4 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <BookOpen className="mb-3 h-7 w-7 text-indigo-600" />
            <h3 className="font-bold text-slate-900 dark:text-white">PYQ-Style Important Q&amp;A</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              1-mark, 2-mark &amp; 5-mark answers formatted the exact way TN board teachers correct papers.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CheckCircle2 className="mb-3 h-7 w-7 text-emerald-500" />
            <h3 className="font-bold text-slate-900 dark:text-white">Timed MCQ Mock Tests</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Practice 10, 20, or 30 syllabus-matched MCQs per term with instant scorecards &amp; streaks.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <PlayCircle className="mb-3 h-7 w-7 text-rose-500" />
            <h3 className="font-bold text-slate-900 dark:text-white">1-Tap YouTube &amp; Textbooks</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Direct TN SCERT textbook PDFs plus instant Tamil &amp; English video explanations per question.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
