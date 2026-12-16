import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@/lib/supabase/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function cleanJson(text: string) {
  return text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
}

function normalizeQuestion(q: string) {
  return q
    .toLowerCase()
    .replace(/[^\w\s\u0B80-\u0BFF\u0900-\u097F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function generateSmart(prompt: string, jsonMode = true) {
  const modelsToTry = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
  ];
  
  let lastErr: unknown;

    for (let i = 0; i < modelsToTry.length; i++) {
    try {
      const m = genAI.getGenerativeModel({
        model: modelsToTry[i],
        generationConfig: {
          maxOutputTokens: 8192,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      });
      const res = await m.generateContent(prompt);
      return res.response.text();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  throw lastErr;
}


export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to use AI study tools.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      action,
      board = 'TN',
      studentClass,
      subjectCode,
      subjectName,
      termCode,
      termLabel,
      medium = 'English',
      marks = 2,
      count = 5,
      difficulty = 'Medium',
      questionId,
      questionText,
      answerText,
      paperType = 'repeated',
      yearLabel = 'Most Repeated Model Paper',
    } = body;

    if (action === 'questions') {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count: recentCount } = await supabase
        .from('ai_generations')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', oneHourAgo);

      if ((recentCount || 0) >= 15) {
        return NextResponse.json(
          { error: 'Hourly AI generation limit reached. Please try again shortly!' },
          { status: 429 }
        );
      }
    }

    const isCbse = board === 'CBSE';
    const boardLabel = isCbse
      ? 'CBSE (NCERT Syllabus)'
      : 'Tamil Nadu State Board (Samacheer Kalvi)';

    const isTamilOutput =
      subjectCode === 'tamil' || (!isCbse && medium === 'Tamil');
    const isHindiOutput = subjectCode === 'hindi';

    const langInstruction = isTamilOutput
      ? 'Write ALL questions, options, step-by-step answers, and explanations strictly in natural, accurate Tamil script (தமிழ்) suitable for school students. Do NOT write English sentences.'
      : isHindiOutput
      ? 'Write ALL questions, options, step-by-step answers, and explanations strictly in natural, accurate Hindi Devanagari script (हिंदी) suitable for CBSE NCERT students. Do NOT write English sentences.'
      : isCbse
      ? 'Write ALL questions, options, and answers in clear, simple English aligned strictly with NCERT textbooks and CBSE Board marking scheme.'
      : 'Write ALL questions, options, and answers in very simple, everyday English that even a young school kid can easily read and understand.';

    const formattingRules = `CRITICAL FORMATTING & TONE RULES:
- Write ONLY the direct question text in "question" — NEVER start with prefixes like "Class 8 English Annual Exam:" or "Question 1:".
- Explain every answer like a friendly teacher teaching a school kid: short, simple sentences with plenty of spacing.
- Put EACH step on a new line using labels like:
  Given: ...
  Step 1 (Formula): ...
  Step 2 (Substitute): ...
  Step 3 (Calculate): ...
  Final Answer: ...
  (For theory/English/Science questions, use Point 1:, Point 2:, etc., each on its own separate line. If Tamil, use படி 1:, படி 2:, இறுதி விடை:. If Hindi, use चरण 1:, चरण 2:, अंतिम उत्तर:.)
- NEVER use LaTeX syntax like $, $$, \\frac, \\sqrt, \\text{...}, \\times, or ^.
- Write clean short symbols directly like 5000 × (1 + 10/100)², 5 cm, 10%, ₹ 5,000, x², √25, π, θ, °, ÷, →, H₂O.`;

    // ACTION 1: UNIQUE PYQ-STYLE IMPORTANT QUESTIONS
    if (action === 'questions') {
      const { data: existingRows } = await supabase
        .from('question_bank')
        .select('question')
        .eq('board', board)
        .eq('class', Number(studentClass))
        .eq('subject_code', subjectCode)
        .eq('term_code', termCode)
        .eq('medium', medium)
        .eq('marks', Number(marks));

      const existingList = (existingRows || []).map((r) => r.question);
      const existingNormalized = new Set(existingList.map(normalizeQuestion));

      const avoidBlock =
        existingList.length > 0
          ? `\nSTRICT NO-DUPLICATE RULE: The following ${existingList.length} questions ALREADY exist. Do NOT repeat, copy, or slightly rephrase ANY of them—pick completely different chapters, exercises, or topics from the ${termLabel} syllabus:\n${existingList
              .slice(0, 40)
              .map((q, i) => `${i + 1}. ${q}`)
              .join('\n')}\n`
          : '';

      const prompt = `You are a friendly ${boardLabel} school teacher.
Generate ${count} brand-new, unique ${marks}-mark exam questions matching the ${boardLabel} Previous Year Question (PYQ) paper pattern for:
- Class: ${studentClass}
- Subject: ${subjectName}
- Exam Term: ${termLabel} (strictly cover chapters up to ${termLabel} syllabus)
- Medium: ${medium}

${langInstruction}
${formattingRules}
${avoidBlock}
Marks structure:
- If 1 mark: Short objective PYQ / MCQ / Assertion-Reason question + 1 clear, simple answer line.
- If 2 marks: Super clear 2-step or 2-point kid-friendly answer on separate lines.
- If 5 marks: Brief simple heading + 5 short, easy-to-memorize step-by-step lines (1 mark per point).

Return ONLY a valid JSON array:
[{"question": "...", "answer": "..."}]`;

      const rawText = await generateSmart(prompt, true);
      const parsed: { question: string; answer: string }[] = JSON.parse(
        cleanJson(rawText)
      );

      const uniqueNewItems: { question: string; answer: string }[] = [];
      for (const item of parsed) {
        const norm = normalizeQuestion(item.question);
        if (norm && !existingNormalized.has(norm)) {
          existingNormalized.add(norm);
          uniqueNewItems.push(item);
        }
      }

      if (uniqueNewItems.length === 0) {
        return NextResponse.json({ questions: [] });
      }

      const rowsToInsert = uniqueNewItems.map((item) => ({
        board,
        class: Number(studentClass),
        subject_code: subjectCode,
        term_code: termCode,
        medium,
        marks: Number(marks),
        question: item.question,
        answer: item.answer,
        source: 'ai',
      }));

      const { data: inserted, error } = await supabase
        .from('question_bank')
        .insert(rowsToInsert)
        .select('*');

      if (error) throw error;

      await supabase.from('ai_generations').insert({
        class: Number(studentClass),
        subject_code: subjectCode,
        term_code: termCode,
        medium,
        marks: Number(marks),
        payload: inserted,
      });

      return NextResponse.json({ questions: inserted });
    }
        // ACTION 2: GENERATE MCQ MOCK TEST
    if (action === 'mock') {
      const { data: existingMock } = await supabase
        .from('mock_tests')
        .select('*')
        .eq('board', board)
        .eq('class', Number(studentClass))
        .eq('subject_code', subjectCode)
        .eq('term_code', termCode)
        .eq('medium', medium)
        .eq('difficulty', difficulty)
        .limit(1)
        .maybeSingle();

      if (existingMock && Array.isArray(existingMock.questions) && existingMock.questions.length >= count) {
        return NextResponse.json({
          questions: existingMock.questions.slice(0, count),
          cached: true,
        });
      }

      const prompt = `Generate ${count} multiple-choice questions (MCQs) strictly from the ${boardLabel} syllabus for:
- Class: ${studentClass}
- Subject: ${subjectName}
- Exam Term: ${termLabel}
- Difficulty: ${difficulty}
- Medium: ${medium}

${langInstruction}
${formattingRules}

Return ONLY a valid JSON array:
[{"q": "Question text", "options": ["Option A", "Option B", "Option C", "Option D"], "correct": 0, "explanation": "Super simple 1-line kid-friendly reason why this option is correct"}]`;

      const rawText = await generateSmart(prompt, true);
      const parsed = JSON.parse(cleanJson(rawText));

      await supabase.from('mock_tests').insert({
        board,
        class: Number(studentClass),
        subject_code: subjectCode,
        term_code: termCode,
        medium,
        difficulty,
        questions: parsed,
      });

      return NextResponse.json({ questions: parsed, cached: false });
    }

    // ACTION 3: SIMPLE STEP-BY-STEP EXPLANATION
    if (action === 'explain') {
      const prompt = `Explain this ${boardLabel} Class ${studentClass} ${subjectName} exam question as if you are teaching a small kid—use super easy words, tiny step-by-step lines, and a fun memory trick:
Question: ${questionText}
Standard Answer: ${answerText}

${langInstruction}
${formattingRules}
Keep it friendly, simple, and easy to memorize (max 120 words).`;

      const explanation = (await generateSmart(prompt, false)).trim();

      if (questionId) {
        await supabase
          .from('question_bank')
          .update({ simple_explanation: explanation })
          .eq('id', questionId);
      }

      return NextResponse.json({ explanation });
    }

        // ACTION 4: GENERATE REAL PRINTABLE EXAM PAPER (WITH INSTANT DB FALLBACK IF 503)
    if (action === 'paper') {
      const { data: allExistingPapers } = await supabase
        .from('exam_papers')
        .select('year_label, paper_data')
        .eq('board', board)
        .eq('class', Number(studentClass))
        .eq('subject_code', subjectCode)
        .eq('term_code', termCode)
        .eq('medium', medium);

      const exactMatch = (allExistingPapers || []).find(
        (p) => p.year_label === yearLabel
      );

      if (exactMatch?.paper_data) {
        return NextResponse.json({ paper: exactMatch.paper_data, cached: true });
      }

      const officialHeader = isCbse
        ? 'CENTRAL BOARD OF SECONDARY EDUCATION — CBSE (NCERT)'
        : 'TAMIL NADU STATE BOARD — SAMACHEER KALVI';
      const subTitle =
        paperType === 'repeated'
          ? 'MOST REPEATED QUESTIONS — MODEL QUESTION PAPER'
          : `${yearLabel} PATTERN — ${termLabel.toUpperCase()} MODEL PRACTICE PAPER`;

      const usedQuestions: string[] = [];
      (allExistingPapers || []).forEach((p) => {
        const d = p.paper_data as {
          part1?: { q: string }[];
          part2?: string[];
          part3?: string[];
        };
        (d?.part1 || []).forEach((item) => usedQuestions.push(item.q));
        (d?.part2 || []).forEach((q) => usedQuestions.push(q));
        (d?.part3 || []).forEach((q) => usedQuestions.push(q));
      });

      const noRepeatClause =
        usedQuestions.length > 0
          ? `\nSTRICT UNIQUENESS RULE: Do NOT use or rephrase ANY of these questions already used in other papers:\n${usedQuestions
              .slice(0, 40)
              .map((q) => `- ${q}`)
              .join('\n')}\n`
          : '';

            const isScienceLabSubject =
        Number(studentClass) >= 11 &&
        ['physics', 'chemistry', 'biology', 'cs'].includes(subjectCode);

      const paperDuration = isCbse
        ? '3.00 Hours'
        : Number(studentClass) >= 10
        ? '3.00 Hours'
        : '2.30 Hours';

      const paperMaxMarks = isCbse
        ? isScienceLabSubject
          ? '70'
          : '80'
        : Number(studentClass) >= 11 && isScienceLabSubject
        ? '70'
        : '100';

      const paperFocus = isCbse
        ? `Create a full ${paperMaxMarks}-mark CBSE (NCERT) ${
            paperType === 'repeated' ? 'MOST REPEATED QUESTIONS MODEL PAPER' : `${yearLabel} PATTERN SAMPLE PAPER`
          } strictly aligned to NCERT textbooks for Class ${studentClass} ${subjectName} (${termLabel}).`
        : `Create a full ${paperMaxMarks}-mark Tamil Nadu State Board (Samacheer Kalvi) ${
            paperType === 'repeated' ? 'MOST REPEATED QUESTIONS MODEL PAPER' : `${yearLabel} PATTERN QUESTION PAPER`
          } strictly aligned to Samacheer Kalvi book-back & creative exercises for Class ${studentClass} ${subjectName} (${termLabel}).`;

      const structureRules = isCbse
        ? `- Follow the EXACT CBSE NCERT ${paperMaxMarks}-Mark Blueprint:
  * "part1" (Section A): Exactly 20 1-mark MCQs (include 2 Assertion-Reason MCQs). Each item has "q" and "options" (4 choices).
  * "part2" (Section B): Exactly 5 2-mark Very Short Answer questions. Question text ONLY.
  * "part3" (Section C & D): Exactly 10 questions — first 6 are 3-mark Short Answer questions, followed by 4 5-mark Long Answer questions with "(OR)" internal choice. Question text ONLY.
  * "part4" (Section E): Exactly 3 4-mark Case-Based / Source-Based passage questions with sub-questions (i), (ii), (iii). Question text ONLY.`
        : `- Follow the EXACT Tamil Nadu Samacheer Kalvi ${paperMaxMarks}-Mark Blueprint:
  * "part1" (Part I): Exactly 14 1-mark MCQs from Samacheer Kalvi exercises. Each item has "q" and "options" (4 choices).
  * "part2" (Part II): Exactly 10 2-mark Short Answer questions. Question text ONLY.
  * "part3" (Part III): Exactly 10 5-mark Detailed Answer questions, each with "(a) ...\\n(OR)\\n(b) ..." internal choice. Question text ONLY.
  * "part4" (Part IV): Exactly 2 8-mark questions with "(a) ...\\n(OR)\\n(b) ..." internal choice (for Maths: Q35 Practical Geometry and Q36 Graph; for Social: Map/Essay; for Science/Languages: Long Essay/Diagram). Question text ONLY.`;

      const prompt = `${paperFocus}

${langInstruction}
${noRepeatClause}
CRITICAL REAL EXAM PAPER RULES:
- This is a REAL QUESTION PAPER — DO NOT include ANY answers, solutions, or hints!
- NEVER use LaTeX syntax like $, $$, \\frac, \\sqrt, or ^. Use clean symbols like x², √25, π, θ, °, ×, ÷, 5 cm.
${structureRules}

Return ONLY valid JSON:
{
  "headerTitle": "${officialHeader}",
  "subTitle": "${subTitle}",
  "duration": "${paperDuration}",
  "maxMarks": "${paperMaxMarks}",
  "part1": [{"q": "1. Question text?", "options": ["Option A", "Option B", "Option C", "Option D"]}],
  "part2": ["15. Two-mark question text?"],
  "part3": ["25. (a) Five-mark question A?\\n(OR)\\n(b) Five-mark question B?"],
  "part4": ["35. (a) Eight-mark / Case-based question A?\\n(OR)\\n(b) Eight-mark / Case-based question B?"]
}`;

      try {
        const rawText = await generateSmart(prompt, true);
        const paperData = JSON.parse(cleanJson(rawText));

        await supabase.from('exam_papers').upsert(
          {
            board,
            class: Number(studentClass),
            subject_code: subjectCode,
            term_code: termCode,
            medium,
            paper_type: paperType,
            year_label: yearLabel,
            paper_data: paperData,
          },
          { onConflict: 'board,class,subject_code,term_code,medium,paper_type,year_label' }
        );

        return NextResponse.json({ paper: paperData, cached: false });
      } catch {
        const { data: bankRows } = await supabase
          .from('question_bank')
          .select('marks, question')
          .eq('board', board)
          .eq('class', Number(studentClass))
          .eq('subject_code', subjectCode)
          .limit(30);

        const q1 = (bankRows || []).filter((r) => r.marks === 1);
        const q2 = (bankRows || []).filter((r) => r.marks === 2);
        const q5 = (bankRows || []).filter((r) => r.marks === 5);

        const fallbackPaper = {
          headerTitle: officialHeader,
          subTitle,
          duration: paperDuration,
          maxMarks: paperMaxMarks,
          part1: (q1.length > 0 ? q1 : bankRows || []).slice(0, isCbse ? 20 : 14).map((r, i) => ({
            q: `${i + 1}. ${r.question}`,
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
          })),
          part2: (q2.length > 0 ? q2 : bankRows || [])
            .slice(0, isCbse ? 5 : 10)
            .map((r, i) => `${i + (isCbse ? 21 : 15)}. ${r.question}`),
          part3: (q5.length > 0 ? q5 : bankRows || [])
            .slice(0, 10)
            .map((r, i) => `${i + (isCbse ? 26 : 25)}. ${r.question}`),
          part4: (q5.length > 0 ? q5 : bankRows || [])
            .slice(0, isCbse ? 3 : 2)
            .map((r, i) => `${i + (isCbse ? 36 : 35)}. ${r.question}`),
        };

        return NextResponse.json({ paper: fallbackPaper, fallback: true });
      }
    }

    
  


    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: unknown) {
    console.error('AI Route Error:', err);
    const message = err instanceof Error ? err.message : 'Failed to process AI request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

