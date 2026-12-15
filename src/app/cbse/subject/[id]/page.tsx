import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { CBSE_EXAM_TERMS } from '@/lib/tn-config';
import BottomNav from '@/components/BottomNav';
import { ArrowLeft, Calendar, ChevronRight } from 'lucide-react';

export default async function CbseSubjectTermPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('class, stream')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) redirect('/onboarding');

  const { data: subject } = await supabase
    .from('subjects')
    .select('*')
    .eq('board', 'CBSE')
    .eq('class', profile.class)
    .eq('code', id)
    .limit(1)
    .maybeSingle();

  const subjectName = subject?.name || id.toUpperCase();
  const subjectIcon = subject?.icon || '📘';

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/cbse/home"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to CBSE Subjects
          </Link>

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-950">
              {subjectIcon}
            </div>
            <div>
              <h1 className="text-xl font-extrabold">{subjectName}</h1>
              <p className="text-xs font-medium text-slate-500">
                CBSE Class {profile.class} • NCERT Syllabus • Select Exam Term
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-3 px-5 pt-6">
        <h2 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Select CBSE Exam Term 🗓️
        </h2>

        {CBSE_EXAM_TERMS.map((term, idx) => (
          <Link
            key={term.code}
            href={`/cbse/subject/${id}/${term.code}`}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-sm font-extrabold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                {idx + 1}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  {term.label}
                </h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3 w-3" /> NCERT PYQs, Sample Papers &amp; Mock Test
                </p>
              </div>
            </div>

            <ChevronRight className="h-5 w-5 text-slate-400" />
          </Link>
        ))}
      </main>

      <BottomNav board="CBSE" />
    </div>
  );
}
