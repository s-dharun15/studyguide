'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TN_STREAMS, CBSE_STREAMS } from '@/lib/tn-config';
import BottomNav from '@/components/BottomNav';
import {
  User,
  Save,
  LogOut,
  RotateCcw,
  Loader2,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [board, setBoard] = useState<'TN' | 'CBSE'>('TN');
  const [fullName, setFullName] = useState('');
  const [studentClass, setStudentClass] = useState(10);
  const [stream, setStream] = useState('Bio-Maths');
  const [medium, setMedium] = useState<'English' | 'Tamil'>('English');
  const [school, setSchool] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const classes = Array.from({ length: 7 }, (_, i) => i + 6);
  const activeStreams = board === 'CBSE' ? CBSE_STREAMS : TN_STREAMS;

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);

    const loadProfile = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }
      setUserId(user.id);

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (prof) {
        setBoard((prof.board as 'TN' | 'CBSE') || 'TN');
        setFullName(prof.full_name || '');
        setStudentClass(prof.class || 10);
        setStream(prof.stream || (prof.board === 'CBSE' ? 'Science (PCM)' : 'Bio-Maths'));
        setMedium((prof.medium as 'English' | 'Tamil') || 'English');
        setSchool(prof.school || '');
      }
      setLoading(false);
    };

    loadProfile();
  }, [router]);

  const handleBoardSwitch = (nextBoard: 'TN' | 'CBSE') => {
    setBoard(nextBoard);
    if (nextBoard === 'CBSE') {
      setStream('Science (PCM)');
      setMedium('English');
    } else {
      setStream('Bio-Maths');
    }
  };

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setSavedToast(false);

    const supabase = createClient();
    await supabase.from('profiles').upsert({
      id: userId,
      board,
      full_name: fullName.trim() || 'Student',
      class: studentClass,
      stream: studentClass >= 11 ? stream : null,
      medium: board === 'CBSE' ? 'English' : medium,
      school: school.trim() || null,
    });

    setSaving(false);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      router.push(board === 'CBSE' ? '/cbse/home' : '/home');
    }, 800);
  };

  const handleResetData = async () => {
    if (!userId) return;
    const confirmed = window.confirm(
      'Reset all your mock test scores and saved bookmarks? This cannot be undone.'
    );
    if (!confirmed) return;

    const supabase = createClient();
    await supabase.from('attempts').delete().eq('user_id', userId);
    await supabase.from('saved_questions').delete().eq('user_id', userId);
    alert('Study progress and bookmarks reset!');
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">Student Profile &amp; Settings ⚙️</h1>
              <p className="text-xs text-slate-500">
                Switch Board (TN / CBSE), Class, Group, or Theme anytime
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            {darkMode ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-5 pt-5">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          </div>
        ) : (
          <>
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              {savedToast && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Saved! Redirecting to your {board === 'CBSE' ? 'CBSE' : 'TN State Board'} hub...
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Education Board
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleBoardSwitch('TN')}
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
                    onClick={() => handleBoardSwitch('CBSE')}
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
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Class (Standard)
                </label>
                <select
                  value={studentClass}
                  onChange={(e) => setStudentClass(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  {classes.map((cls) => (
                    <option key={cls} value={cls}>
                      Class {cls} ({cls}th Standard)
                    </option>
                  ))}
                </select>
              </div>

              {studentClass >= 11 && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Stream / Group
                  </label>
                  <select
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                  >
                    {activeStreams.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              
                              {board === 'TN' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Medium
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
                  School Name
                </label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </button>
            </form>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={handleResetData}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 py-3 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Mock Test &amp; Saved Data
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>

            <p className="pt-2 text-center text-[11px] font-medium text-slate-400">
              StudyGuide • Built for TN State Board &amp; CBSE Students 🇮🇳
            </p>
          </>
        )}
      </main>

      <BottomNav board={board} />
    </div>
  );
}

