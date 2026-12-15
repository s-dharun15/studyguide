'use client';

import { useState, useEffect } from 'react';
import { CalendarClock, Pencil, Check, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface ExamCountdownBannerProps {
  userId: string;
  initialLabel?: string | null;
  initialDate?: string | null;
}

export default function ExamCountdownBanner({
  userId,
  initialLabel,
  initialDate,
}: ExamCountdownBannerProps) {
  const [label, setLabel] = useState(initialLabel || 'Half Yearly Exam');
  const [targetDate, setTargetDate] = useState(initialDate || '2026-12-17');
  const [editing, setEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(label);
  const [draftDate, setDraftDate] = useState(targetDate);

  useEffect(() => {
    const saved = localStorage.getItem(`exam_target_${userId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.label) {
          setLabel(parsed.label);
          setDraftLabel(parsed.label);
        }
        if (parsed.date) {
          setTargetDate(parsed.date);
          setDraftDate(parsed.date);
        }
      } catch {
        // ignore
      }
    }
  }, [userId]);

  const calculateDaysLeft = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr + 'T00:00:00');
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const daysLeft = calculateDaysLeft(targetDate);

  const handleSave = async () => {
    const finalLabel = draftLabel.trim() || 'Upcoming Exam';
    const finalDate = draftDate || targetDate;

    setLabel(finalLabel);
    setTargetDate(finalDate);
    setEditing(false);

    localStorage.setItem(
      `exam_target_${userId}`,
      JSON.stringify({ label: finalLabel, date: finalDate })
    );

    try {
      const supabase = createClient();
      await supabase
        .from('profiles')
        .update({
          target_exam_label: finalLabel,
          target_exam_date: finalDate,
        })
        .eq('id', userId);
    } catch {
      // Saved locally even if DB is temporarily unavailable
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white shadow-md">
      {editing ? (
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-100">
            Set Your Exact School Exam Date 📅
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              placeholder="e.g. Half Yearly Exam"
              className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white placeholder-indigo-200 outline-none ring-1 ring-white/30 focus:ring-2 focus:ring-white"
            />
            <input
              type="date"
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white outline-none ring-1 ring-white/30 focus:ring-2 focus:ring-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-1.5 text-xs font-extrabold text-indigo-600 shadow hover:bg-indigo-50"
            >
              <Check className="h-3.5 w-3.5" /> Save Target
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-indigo-100">Upcoming Exam Target</p>
                <button
                  type="button"
                  onClick={() => {
                    setDraftLabel(label);
                    setDraftDate(targetDate);
                    setEditing(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-white/25"
                >
                  <Pencil className="h-2.5 w-2.5" /> Edit
                </button>
              </div>
              <p className="text-sm font-extrabold">{label}</p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl bg-white/20 px-3 py-1.5 text-right">
            <span className="text-base font-extrabold">{daysLeft}</span>
            <span className="ml-1 text-xs font-medium">
              {daysLeft === 1 ? 'day left' : 'days left'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
