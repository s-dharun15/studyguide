'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TN_STREAMS, CBSE_STREAMS } from '@/lib/tn-config';
import { GraduationCap, Loader2 } from 'lucide-react';

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialClass = Number(searchParams.get('class')) || 10;

  const [board, setBoard] = useState<'TN' | 'CBSE'>('TN');
  const [fullName, setFullName] = useState('');
  const [studentClass, setStudentClass] = useState<number>(
    initialClass >= 6 && initialClass <= 12 ? initialClass : 10
  );
  const [stream, setStream] = useState<string>('Bio-Maths');
  const [medium, setMedium] = useState<'English' | 'Tamil'>('English');
  const [school, setSchool] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const classes = Array.from({ length: 7 }, (_, i) => i + 6);
  const activeStreams = board === 'CBSE' ? CBSE_STREAMS : TN_STREAMS;

  const handleBoardChange = (nextBoard: 'TN' | 'CBSE') => {
    setBoard(nextBoard);
    if (nextBoard === 'CBSE') {
      setStream('Science (PCM)');
      setMedium('English');
    } else {
      setStream('Bio-Maths');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const today = new Date().toISOString().split('T')[0];

      const { error: upsertErr } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: fullName.trim() || 'Student',
        board,
        class: studentClass,
        stream: studentClass >= 11 ? stream : null,
        medium: board === 'CBSE' ? 'English' : medium,
        school: school.trim() || null,
        streak_count: 1,
        last_active_date: today,
      });

      if (upsertErr) throw upsertErr;

      router.push(board === 'CBSE' ? '/cbse/home' : '/home');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Set Up Your Study Profile 🎯
          </h1>
          <p className="text-xs text-slate-500">
            Select your Board &amp; Class to load your exact syllabus
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-4">
        {/* BOARD SELECTOR */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
            Select Education Board
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleBoardChange('TN')}
              className={`rounded-xl border-2 py-2.5 text-xs font-extrabold transition ${
                board === 'TN'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              🏛️ TN State Board
            </button>
            <button
              type="button"
              onClick={() => handleBoardChange('CBSE')}
              className={`rounded-xl border-2 py-2.5 text-xs font-extrabold transition ${
                board === 'CBSE'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              📘 CBSE (NCERT)
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
            Your Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Kavya S"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
            Select Class
          </label>
          <div className="grid grid-cols-4 gap-2">
            {classes.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setStudentClass(cls)}
                className={`rounded-xl border-2 py-2.5 text-sm font-bold transition ${
                  studentClass === cls
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {cls}th
              </button>
            ))}
          </div>
        </div>

        {studentClass >= 11 && (
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              Select Stream (Class {studentClass})
            </label>
            <div className="grid grid-cols-1 gap-2">
              {activeStreams.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStream(st)}
                  className={`rounded-xl border-2 px-4 py-2.5 text-left text-xs font-bold transition ${
                    stream === st
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        )}

        {board === 'TN' && (
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
              Select Medium
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(['English', 'Tamil'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMedium(m)}
                  className={`rounded-xl border-2 py-2.5 text-sm font-bold transition ${
                    medium === m
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                  }`}
                >
                  {m === 'Tamil' ? 'தமிழ் (Tamil)' : 'English Medium'}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
            School Name <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            type="text"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            placeholder="e.g., Kendriya Vidyalaya / DAV Public School"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Start Studying ({board === 'CBSE' ? 'CBSE' : 'TN Board'}) 🚀
        </button>
      </form>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-10 dark:bg-[#0b0f19]">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <OnboardingForm />
      </Suspense>
    </div>
  );
}
