'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, Loader2, ArrowLeft } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedClass = searchParams.get('class') || '10';

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectAfterAuth = async (userId: string) => {
    const supabase = createClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (profile) {
      router.push('/home');
    } else {
      router.push(`/onboarding?class=${preselectedClass}`);
    }
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      if (isSignUp) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpErr) throw signUpErr;
        if (data.user) {
          await redirectAfterAuth(data.user.id);
        }
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) throw signInErr;
        if (data.user) {
          await redirectAfterAuth(data.user.id);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoStudent = async () => {
    setDemoLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const demoEmail = 'demo@StudyGuide.app';
      const demoPassword = 'DemoStudent123!';

      let userId: string | undefined;

      const signInRes = await supabase.auth.signInWithPassword({
        email: demoEmail,
        password: demoPassword,
      });

      if (signInRes.data.user) {
        userId = signInRes.data.user.id;
      } else {
        const signUpRes = await supabase.auth.signUp({
          email: demoEmail,
          password: demoPassword,
        });
        if (signUpRes.error) throw signUpRes.error;
        userId = signUpRes.data.user?.id;
      }

      if (userId) {
        const clsNum = Number(preselectedClass) || 10;
        await supabase.from('profiles').upsert({
          id: userId,
          full_name: 'Arjun (Demo Student)',
          class: clsNum,
          stream: clsNum >= 11 ? 'Computer Science' : null,
          medium: 'English',
          school: 'Govt Higher Secondary School, TN',
          streak_count: 3,
        });
        router.push('/home');
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not start demo mode');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <Link
        href="/"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
      </Link>

      <div className="mb-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#312e81] shadow-md">
          <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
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

        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {isSignUp ? 'Create Student Account 🎒' : 'Welcome Back to StudyGuide 👋'}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {isSignUp
            ? 'Save your progress, bookmarks & mock test streaks for free.'
            : 'Sign in to access your class subjects, PYQs & mock tests.'}
        </p>
      </div>

      <button
        type="button"
        onClick={handleDemoStudent}
        disabled={demoLoading || loading}
        className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 py-3 text-sm font-bold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
      >
        {demoLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4 text-amber-500" />
        )}
        1-Click Demo Student (Class {preselectedClass})
      </button>

      <div className="relative mb-5 flex items-center justify-center">
        <div className="w-full border-t border-slate-200 dark:border-slate-800" />
        <span className="bg-white px-3 text-[11px] font-semibold uppercase text-slate-400 dark:bg-slate-900">
          or use email
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          disabled={loading || demoLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSignUp ? 'Sign Up & Continue' : 'Login'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          type="button"
          onClick={() => setIsSignUp((prev) => !prev)}
          className="font-bold text-indigo-600 hover:underline"
        >
          {isSignUp ? 'Login here' : 'Sign up free'}
        </button>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-4 py-10 dark:bg-[#0b0f19]">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
