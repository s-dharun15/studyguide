'use client';

import { X, Printer, Download } from 'lucide-react';

export interface Part1Item {
  q: string;
  options: string[];
}

export interface ExamPaperData {
  headerTitle: string;
  subTitle: string;
  duration: string;
  maxMarks: string;
  part1: (Part1Item | string)[];
  part2: string[];
  part3: string[];
}

interface QuestionPaperModalProps {
  paper: ExamPaperData;
  board?: 'TN' | 'CBSE';
  studentClass: number;
  subjectName: string;
  termLabel: string;
  medium: string;
  onClose: () => void;
}

export default function QuestionPaperModal({
  paper,
  board = 'TN',
  studentClass,
  subjectName,
  termLabel,
  medium,
  onClose,
}: QuestionPaperModalProps) {
  const optLabels = ['(a)', '(b)', '(c)', '(d)'];
  const isCbse = board === 'CBSE';
  const subjLower = subjectName.toLowerCase();

  const isScienceLabSubject =
    studentClass >= 11 &&
    (subjLower.includes('physics') ||
      subjLower.includes('chemistry') ||
      subjLower.includes('biology') ||
      subjLower.includes('computer'));

    // Exact Official Duration
  const officialDuration = isCbse
    ? '3.00 Hours'
    : studentClass >= 10
    ? '3.00 Hours'
    : '2.30 Hours';

  // Exact Official Maximum Marks (100 Marks for TN State Board, 70 for +1/+2 Science)
  const officialMaxMarks = isCbse
    ? isScienceLabSubject
      ? '70'
      : '80'
    : studentClass >= 11 && isScienceLabSubject
    ? '70'
    : '100';


  // Authentic Section Labels & Mark Weights
  const sec1Title = isCbse
    ? 'SECTION – A (Multiple Choice Questions)'
    : 'PART – I (Choose the Correct Answer)';
  const sec1Marks = isCbse
    ? isScienceLabSubject
      ? '16 × 1 = 16'
      : '20 × 1 = 20'
    : studentClass >= 10
    ? '14 × 1 = 14'
    : '10 × 1 = 10';

  const sec2Title = isCbse
    ? 'SECTION – B (Very Short Answer Questions)'
    : 'PART – II (Short Answer Questions)';
  const sec2Marks = isCbse
    ? '5 × 2 = 10'
    : studentClass >= 10
    ? '10 × 2 = 20'
    : '5 × 2 = 10';

  const sec3Title = isCbse
    ? 'SECTION – C & D (Short & Long Answer Questions — 3M & 5M)'
    : 'PART – III & IV (Detailed Answer Questions — 5M & 8M)';
  const sec3Marks = isCbse
    ? isScienceLabSubject
      ? '44 Marks'
      : '50 Marks'
    : studentClass >= 10
    ? '66 Marks'
    : '40 Marks';

  const resolvedHeader = isCbse
    ? 'CENTRAL BOARD OF SECONDARY EDUCATION — CBSE (NCERT)'
    : 'TAMIL NADU STATE BOARD — SAMACHEER KALVI';

  const resolvedSubtitle = isCbse
    ? `CBSE Class ${studentClass} — ${subjectName} (${termLabel}) • NCERT`
    : `Class ${studentClass} — ${subjectName} (${termLabel}) • ${medium} Medium`;

  const handleDirectFileDownload = () => {
    const part1Lines = (paper.part1 || []).map((item) => {
      if (typeof item === 'string') return item;
      const opts = (item.options || [])
        .map((o, i) => `${optLabels[i]} ${o}`)
        .join('    ');
      return `${item.q}\n   ${opts}`;
    });

    const content = [
      resolvedHeader,
      paper.subTitle,
      resolvedSubtitle,
      `Time Allowed: ${officialDuration} | Maximum Marks: ${officialMaxMarks}`,
      '====================================================================',
      '',
      `${sec1Title}                     [${sec1Marks}]`,
      ...part1Lines,
      '',
      `${sec2Title}                     [${sec2Marks}]`,
      ...(paper.part2 || []),
      '',
      `${sec3Title}                     [${sec3Marks}]`,
      ...(paper.part3 || []),
      '',
      '====================================================================',
      '*** StudyGuide — All the Best for Your Exams! ***',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board}_Class_${studentClass}_${subjectName}_${paper.subTitle.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    const sheet = document.getElementById('printable-question-paper');
    if (!sheet) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank', 'width=900,height=1100');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${board}_Class_${studentClass}_${subjectName}</title>
          <script src="https://tailwindcss.com"></script>
          <style>
            @page { margin: 14mm; }
            body { font-family: Georgia, 'Times New Roman', serif; background: #fff; color: #000; }
          </style>
        </head>
        <body class="p-4">
          ${sheet.innerHTML}
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); window.close(); }, 400);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-300 bg-white text-slate-900 shadow-2xl">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-3xl border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            Official Exam Paper Preview 📄
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDirectFileDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Direct Download
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-indigo-700"
            >
              <Printer className="h-4 w-4" />
              Save as PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Authentic Question Paper Sheet */}
        <div id="printable-question-paper" className="p-6 font-serif sm:p-10">
          <div className="border-b-2 border-slate-900 pb-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
              {resolvedHeader}
            </p>
            <h2 className="mt-1 text-lg font-extrabold uppercase sm:text-xl">
              {paper.subTitle}
            </h2>
            <p className="mt-1 text-sm font-bold">{resolvedSubtitle}</p>

            <div className="mt-3 flex items-center justify-between border-t border-slate-400 pt-2 text-xs font-bold">
              <span>Time Allowed: {officialDuration}</span>
              <span>Maximum Marks: {officialMaxMarks}</span>
            </div>
          </div>

          {/* SECTION A / PART I */}
          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between border-b border-slate-400 pb-1 text-sm font-extrabold uppercase">
              <span>{sec1Title}</span>
              <span>{sec1Marks}</span>
            </div>
            <div className="space-y-4 text-sm leading-relaxed">
              {(paper.part1 || []).map((item, idx) => {
                if (typeof item === 'string') {
                  return (
                    <p key={idx} className="whitespace-pre-line font-medium">
                      {item}
                    </p>
                  );
                }
                return (
                  <div key={idx} className="break-inside-avoid">
                    <p className="font-medium text-slate-900">{item.q}</p>
                    <div className="mt-1.5 grid grid-cols-2 gap-x-6 gap-y-1 pl-4 text-[13px] text-slate-800">
                      {(item.options || []).map((opt, oIdx) => (
                        <div key={oIdx}>
                          <span className="mr-1.5 font-semibold">{optLabels[oIdx]}</span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION B / PART II */}
          <section className="mt-7">
            <div className="mb-3 flex items-center justify-between border-b border-slate-400 pb-1 text-sm font-extrabold uppercase">
              <span>{sec2Title}</span>
              <span>{sec2Marks}</span>
            </div>
            <div className="space-y-3 text-sm leading-relaxed">
              {(paper.part2 || []).map((q, idx) => (
                <p key={idx} className="break-inside-avoid whitespace-pre-line font-medium">
                  {q}
                </p>
              ))}
            </div>
          </section>

          {/* SECTION C & D / PART III & IV */}
          <section className="mt-7">
            <div className="mb-3 flex items-center justify-between border-b border-slate-400 pb-1 text-sm font-extrabold uppercase">
              <span>{sec3Title}</span>
              <span>{sec3Marks}</span>
            </div>
            <div className="space-y-4 text-sm leading-relaxed">
              {(paper.part3 || []).map((q, idx) => (
                <p key={idx} className="break-inside-avoid whitespace-pre-line font-medium">
                  {q}
                </p>
                              ))}
            </div>
          </section>

                    <div className="mt-8 border-t border-slate-400 pt-3 text-center text-xs font-bold text-slate-600">
            *** StudyGuide — All the Best for Your Exams! ***
            <p className="mt-1 text-[10px] font-normal text-slate-500">
              Practice paper aligned to official board exam pattern. Cross-check key formulas &amp; dates with your official textbook.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

