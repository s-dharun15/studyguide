import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import ExamCountdownBanner from '@/components/ExamCountdownBanner';
import BottomNav from '@/components/BottomNav';
import { Flame, Bookmark, FileCheck2, ChevronRight } from 'lucide-react';

export default async function CbseHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) {
    redirect('/onboarding');
  }

  if (profile.board !== 'CBSE') {
    redirect('/home');
  }

  let subjectsQuery = supabase
    .from('subjects')
    .select('*')
    .eq('board', 'CBSE')
    .eq('class', profile.class)
    .order('name');

  if (profile.class >= 11 && profile.stream) {
    subjectsQuery = subjectsQuery.eq('stream', profile.stream);
  } else {
    subjectsQuery = subjectsQuery.is('stream', null);
  }

  const { data: subjects } = await subjectsQuery;

  const { data: questions } = await supabase
    .from('question_bank')
    .select('subject_code')
    .eq('board', 'CBSE')
    .eq('class', profile.class);

  const countBySubject: Record<string, number> = {};
  (questions || []).forEach((q) => {
    countBySubject[q.subject_code] = (countBySubject[q.subject_code] || 0) + 1;
  });

  const { count: savedCount } = await supabase
    .from('saved_questions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              StudyGuide • CBSE Edition 📘
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold">
              Hello, {profile.full_name}! 👋
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500">
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                CBSE Class {profile.class}
              </span>
              {profile.stream && (
                <span className="rounded-md bg-violet-50 px-2 py-0.5 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                  {profile.stream}
                </span>
              )}
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                NCERT Syllabus
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 dark:border-amber-900 dark:bg-amber-950/40">
            <Flame className="h-5 w-5 fill-amber-500 text-amber-500" />
            <span className="text-sm font-extrabold text-amber-800 dark:text-amber-300">
              {profile.streak_count || 1}d
            </span>
            <span className="text-[10px] font-semibold text-amber-600">Streak</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-5 pt-5">
        <ExamCountdownBanner
          userId={user.id}
          initialLabel={profile.target_exam_label}
          initialDate={profile.target_exam_date}
        />

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/mock"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                CBSE Mock Test
              </p>
              <p className="text-[11px] text-slate-500">NCERT MCQ practice</p>
            </div>
          </Link>

          <Link
            href="/progress"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <Bookmark className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                Saved ({savedCount || 0})
              </p>
              <p className="text-[11px] text-slate-500">Revise bookmarks</p>
            </div>
          </Link>
        </div>

        <section id="subjects">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              CBSE Class {profile.class} Subjects 📚
            </h2>
            <span className="text-xs font-medium text-slate-400">
              Tap a subject to study
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(subjects || []).map((subj) => {
              const qCount = countBySubject[subj.code] || 0;
              return (
                <Link
                  key={subj.id}
                  href={`/cbse/subject/${subj.code}`}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-950/60">
                      {subj.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {subj.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {qCount > 0 ? `${qCount} NCERT PYQs Ready` : '5 CBSE Exam Terms Ready'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <BottomNav board="CBSE" />
    </div>
  );
}
