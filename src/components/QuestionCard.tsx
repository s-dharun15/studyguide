'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Bookmark,
  Sparkles,
  Loader2,
  Share2,
} from 'lucide-react';
import { buildYouTubeSearchUrl } from '@/lib/tn-config';

export interface QuestionItem {
  id: string;
  class: number;
  subject_code: string;
  term_code: string;
  medium: string;
  marks: number;
  question: string;
  answer: string;
  simple_explanation?: string | null;
  youtube_url?: string | null;
  source: 'pyq' | 'ai' | 'curated';
}

function formatReadableText(raw: string) {
  return raw
    .replace(/^Class\s+\d+[^:\n]*:\s*/i, '')
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\?text\{([^{}]+)\}/g, '$1')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^n/g, 'ⁿ')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .trim();
}

function renderSpacedLines(text: string) {
  const lines = formatReadableText(text)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2.5">
      {lines.map((line, i) => {
        const colonIdx = line.indexOf(':');
        const hasLabel = colonIdx > 0 && colonIdx < 28;
        const label = hasLabel ? line.slice(0, colonIdx + 1) : null;
        const rest = hasLabel ? line.slice(colonIdx + 1).trim() : line;
        const isFinal =
          label?.toLowerCase().includes('final') ||
          label?.includes('இறுதி');

        return (
          <div
            key={i}
            className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${
              isFinal
                ? 'border border-emerald-300 bg-emerald-100/80 font-semibold text-emerald-950 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-100'
                : 'bg-white/70 text-slate-800 dark:bg-slate-900/60 dark:text-slate-200'
            }`}
          >
            {label && (
              <span className="mr-1.5 font-extrabold text-emerald-700 dark:text-emerald-400">
                {label}
              </span>
            )}
            <span>{rest}</span>
          </div>
        );
      })}
    </div>
  );
}

interface QuestionCardProps {
  item: QuestionItem;
  index: number;
  subjectName: string;
  termLabel: string;
  isSaved: boolean;
  onToggleSave: (questionId: string) => void;
}

export default function QuestionCard({
  item,
  index,
  subjectName,
  termLabel,
  isSaved,
  onToggleSave,
}: QuestionCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [simpleText, setSimpleText] = useState<string | null>(
    item.simple_explanation || null
  );
  const [showSimple, setShowSimple] = useState(false);
  const [loadingSimple, setLoadingSimple] = useState(false);

  const [cachedYtUrl, setCachedYtUrl] = useState<string | null>(
    item.youtube_url || null
  );
  const [loadingYt, setLoadingYt] = useState(false);

  const cleanQuestion = formatReadableText(item.question);
  const cleanAnswer = formatReadableText(item.answer);

  const handleShareWhatsApp = () => {
    const shareMsg = `📚 *StudyGuide — Class ${item.class} ${subjectName}* (${item.marks}M)\n\n*Q:* ${cleanQuestion}\n\n*Ans:*\n${cleanAnswer}`;
    const waUrl = new URL('https://whatsapp.com');
    waUrl.pathname = '/send';
    waUrl.searchParams.set('text', shareMsg);
    window.open(waUrl.toString(), '_blank', 'noopener,noreferrer');
  };

  const handleOpenYouTube = async () => {
    if (cachedYtUrl) {
      window.open(cachedYtUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setLoadingYt(true);
    try {
      const res = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: item.id,
          studentClass: item.class,
          subjectName,
          termLabel,
          questionText: cleanQuestion,
          medium: item.medium,
        }),
      });
      const data = await res.json();
      const targetUrl =
        data.url ||
        buildYouTubeSearchUrl({
          studentClass: item.class,
          subjectName,
          termLabel,
          questionText: cleanQuestion,
          medium: item.medium,
        });
      setCachedYtUrl(targetUrl);
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } catch {
      const fallback = buildYouTubeSearchUrl({
        studentClass: item.class,
        subjectName,
        termLabel,
        questionText: cleanQuestion,
        medium: item.medium,
      });
      window.open(fallback, '_blank', 'noopener,noreferrer');
    } finally {
      setLoadingYt(false);
    }
  };

  const handleSimpleExplain = async () => {
    if (simpleText) {
      setShowSimple((prev) => !prev);
      return;
    }
    setLoadingSimple(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'explain',
          studentClass: item.class,
          subjectName,
          medium: item.medium,
          questionId: item.id,
          questionText: cleanQuestion,
          answerText: cleanAnswer,
        }),
      });
      const data = await res.json();
      if (data.explanation) {
        setSimpleText(formatReadableText(data.explanation));
        setShowSimple(true);
      }
    } catch (err) {
      console.error('Failed to get simple explanation', err);
    } finally {
      setLoadingSimple(false);
    }
  };

  const marksColor =
    item.marks === 1
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
      : item.marks === 2
      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
            Q{index + 1}
          </span>
          <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${marksColor}`}>
            {item.marks}M
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {item.source === 'pyq' ? 'Official PYQ' : 'PYQ Pattern'}
          </span>
        </div>

        <button
          onClick={() => onToggleSave(item.id)}
          aria-label="Save question"
          className={`rounded-xl p-2 transition ${
            isSaved
              ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
              : 'bg-slate-100 text-slate-500 hover:text-slate-800 dark:bg-slate-800 dark:text-slate-400'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <p className="mb-4 whitespace-pre-line text-[15px] font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
        {cleanQuestion}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setShowAnswer((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          {showAnswer ? (
            <>
              <ChevronUp className="h-4 w-4" /> Hide Answer
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> Show Answer
            </>
          )}
        </button>

        <button
          onClick={handleSimpleExplain}
          disabled={loadingSimple}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
        >
          {loadingSimple ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          Simple Step-by-Step
        </button>

        <button
          type="button"
          onClick={handleOpenYouTube}
          disabled={loadingYt}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {loadingYt ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <PlayCircle className="h-4 w-4" />
          )}
          YouTube
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </button>
      </div>

      {showAnswer && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                      <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Exam Answer ({item.marks} Mark{item.marks > 1 ? 's' : ''})
          </div>
          {renderSpacedLines(item.answer)}
                {showAnswer && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Exam Answer ({item.marks} Mark{item.marks > 1 ? 's' : ''})
          </div>
          {renderSpacedLines(item.answer)}
          <p className="mt-3 border-t border-emerald-200/70 pt-2 text-[11px] text-slate-500 dark:border-emerald-800/60 dark:text-slate-400">
            Note: Practice material aligned to syllabus &amp; exam pattern. Always verify key formulas and dates with your official textbook.
          </p>
        </div>
      )}

        </div>
      )}

      {showSimple && simpleText && (
        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            💡 Simple Step-by-Step & Memory Tip
          </div>
          {renderSpacedLines(simpleText)}
        </div>
      )}
    </div>
  );
}

