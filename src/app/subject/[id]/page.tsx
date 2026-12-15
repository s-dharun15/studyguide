import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import BottomNav from '@/components/BottomNav';
import { ArrowLeft, Calendar, ChevronRight, Sparkles } from 'lucide-react';

interface SubjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function SubjectExamTermPage({ params }: SubjectPageProps) {
  const { id: subjectCode } = await params;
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

  // Fetch subject info
  const { data: subject } = await supabase
    .from('subjects')
    .select('*')
    .eq('class', profile.class)
    .eq('code', subjectCode)
    .limit(1)
    .maybeSingle();

  const subjectName = subject?.name || subjectCode.toUpperCase();
  const subjectIcon = subject?.icon || '📘';

  // Fetch all 6 TN exam terms
  const { data: examTerms } = await supabase
    .from('exam_terms')
    .select('*')
    .order('sort_order');

  // Fetch counts of questions & mock tests per term
  const { data: qRows } = await supabase
    .from('question_bank')
    .select('term_code')
    .eq('class', profile.class)
    .eq('subject_code', subjectCode)
    .eq('medium', profile.medium);

  const { data: mockRows } = await supabase
    .from('mock_tests')
    .select('term_code')
    .eq('class', profile.class)
    .eq('subject_code', subjectCode)
    .eq('medium', profile.medium);

  const qCountByTerm: Record<string, number> = {};
  (qRows || []).forEach((r) => {
    qCountByTerm[r.term_code] = (qCountByTerm[r.term_code] || 0) + 1;
  });

  const mockCountByTerm: Record<string, number> = {};
  (mockRows || []).forEach((r) => {
    mockCountByTerm[r.term_code] = (mockCountByTerm[r.term_code] || 0) + 1;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/home"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Subjects
          </Link>

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-950">
              {subjectIcon}
            </div>
            <div>
              <h1 className="text-xl font-extrabold">
                Class {profile.class} {subjectName}
              </h1>
              <p className="text-xs font-medium text-slate-500">
                {profile.medium} Medium • Select your upcoming exam term 👇
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Exam Term Cards */}
      <main className="mx-auto max-w-2xl space-y-3 px-5 pt-6">
        {(examTerms || []).map((term) => {
          const qCount = qCountByTerm[term.code] || 0;
          const mCount = mockCountByTerm[term.code] || 0;
          const isMajorExam = ['quarterly', 'halfyearly', 'annual'].includes(term.code);

          return (
            <Link
              key={term.id}
              href={`/subject/${subjectCode}/${term.code}`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    isMajorExam
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Calendar className="h-5 w-5" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-slate-900 dark:text-white">
                      {term.label}
                    </h2>
                    {isMajorExam && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Major Exam
                      </span>
                    )}
                  </div>

                  <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    {qCount > 0 ? (
                      <span>
                        {qCount} Important Qs • {mCount} Mock Test{mCount === 1 ? '' : 's'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="h-3 w-3" /> Tap to auto-generate PYQs &amp; Mock Test
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <ChevronRight className="h-5 w-5 text-slate-400" />
            </Link>
          );
        })}
      </main>

      <BottomNav />
    </div>
  );
}
