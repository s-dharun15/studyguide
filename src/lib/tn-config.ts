export const TN_STREAMS = [
  'Bio-Maths',
  'Computer Science',
  'Commerce',
] as const;

export const CBSE_STREAMS = [
  'Science (PCM)',
  'Science (PCB)',
  'Commerce',
] as const;

export const EXAM_TERMS = [
  { code: 'mid1', label: '1st Midterm (Unit 1)', short: '1st Mid', nextDate: '2026-07-25' },
  { code: 'quarterly', label: 'Quarterly Exam', short: 'Quarterly', nextDate: '2026-09-20' },
  { code: 'mid2', label: '2nd Midterm (Unit 2)', short: '2nd Mid', nextDate: '2026-11-10' },
  { code: 'halfyearly', label: 'Half Yearly Exam', short: 'Half Yearly', nextDate: '2026-12-18' },
  { code: 'mid3', label: '3rd Midterm (Unit 3)', short: '3rd Mid', nextDate: '2027-01-25' },
  { code: 'annual', label: 'Annual / Public Exam', short: 'Annual', nextDate: '2027-03-15' },
];

export const CBSE_EXAM_TERMS = [
  { code: 'pt1', label: 'Periodic Test 1 (PT-1)', short: 'PT-1' },
  { code: 'halfyearly', label: 'Half Yearly / Mid-Term Exam', short: 'Half Yearly' },
  { code: 'pt2', label: 'Periodic Test 2 (PT-2)', short: 'PT-2' },
  { code: 'preboard', label: 'Pre-Board Exam', short: 'Pre-Board' },
  { code: 'annual', label: 'Annual / CBSE Board Exam', short: 'Board Exam' },
];

export function getTextbookUrlForClass(studentClass: number) {
  const url = new URL('https://tntextbooks.in');
  url.pathname = `/p/${studentClass}th-books.html`;
  return url.toString();
}

const NCERT_BOOK_CODES: Record<string, string> = {
  '6-english': 'fepw1=0-10',
  '6-hindi': 'fhmal1=0-13',
  '6-maths': 'fegp1=0-10',
  '6-science': 'fecu1=0-12',
  '6-social': 'fees1=0-14',
  '7-english': 'gehc1=0-10',
  '7-hindi': 'ghvs1=0-15',
  '7-maths': 'gemh1=0-13',
  '7-science': 'gesc1=0-13',
  '7-social': 'gess1=0-8',
  '8-english': 'hehd1=0-8',
  '8-hindi': 'hhvs1=0-13',
  '8-maths': 'hemh1=0-13',
  '8-science': 'hesc1=0-13',
  '8-social': 'hess1=0-8',
  '9-english': 'iebe1=0-9',
  '9-hindi': 'ihks1=0-13',
  '9-maths': 'iemh1=0-12',
  '9-science': 'iesc1=0-12',
  '9-social': 'iess1=0-5',
  '10-english': 'jeff1=0-9',
  '10-hindi': 'jhks1=0-14',
  '10-maths': 'jemh1=0-14',
  '10-science': 'jesc1=0-13',
  '10-social': 'jess1=0-5',
  '11-english': 'kehb1=0-8',
  '11-maths': 'kemh1=0-14',
  '11-physics': 'keph1=0-7',
  '11-chemistry': 'kech1=0-6',
  '11-biology': 'kebo1=0-19',
  '11-cs': 'kecs1=0-11',
  '11-accountancy': 'keac1=0-8',
  '11-bst': 'kebs1=0-11',
  '11-economics': 'keec1=0-10',
  '12-english': 'lefl1=0-8',
  '12-maths': 'lemh1=0-6',
  '12-physics': 'leph1=0-8',
  '12-chemistry': 'lech1=0-5',
  '12-biology': 'lebo1=0-13',
  '12-cs': 'lecs1=0-13',
  '12-accountancy': 'leac1=0-5',
  '12-bst': 'lebs1=0-8',
  '12-economics': 'leec1=0-6',
};

export function getCbseTextbookUrl(studentClass?: number, subjectCode?: string) {
  const url = new URL('https://ncert.nic.in');
  url.pathname = '/textbook.php';
  const key = `${studentClass}-${subjectCode}`;
  if (studentClass && subjectCode && NCERT_BOOK_CODES[key]) {
    url.search = `?${NCERT_BOOK_CODES[key]}`;
  }
  return url.toString();
}

export function buildYouTubeSearchUrl(params: {
  studentClass: number;
  subjectName: string;
  termLabel?: string;
  questionText: string;
  medium?: string;
  board?: string;
}) {
  const keywords = params.questionText
    .replace(/[^\w\s\u0B80-\u0BFF\u0900-\u097F]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .join(' ');

  const boardPrefix = params.board === 'CBSE' ? 'CBSE NCERT' : 'TN';
  const mediumTag =
    params.board !== 'CBSE' &&
    (params.medium === 'Tamil' || params.subjectName.toLowerCase() === 'tamil')
      ? ' tamil'
      : '';
  const query = `${boardPrefix} class ${params.studentClass} ${params.subjectName} ${keywords}${mediumTag}`.trim();

  const url = new URL('https://youtube.com');
  url.pathname = '/results';
  url.searchParams.set('search_query', query);
  return url.toString();
}

export function getNextExamCountdown() {
  const now = new Date();
  const year = now.getFullYear();

  const schedule = [
    { label: 'Annual / Public Exam', date: new Date(year, 2, 15) },
    { label: '1st Midterm (Unit 1)', date: new Date(year, 6, 25) },
    { label: 'Quarterly Exam', date: new Date(year, 8, 20) },
    { label: '2nd Midterm (Unit 2)', date: new Date(year, 10, 10) },
    { label: 'Half Yearly Exam', date: new Date(year, 11, 20) },
    { label: '3rd Midterm (Unit 3)', date: new Date(year + 1, 0, 25) },
  ];

  for (const exam of schedule) {
    const diffMs = exam.date.getTime() - now.getTime();
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (daysLeft > 0) {
      return { label: exam.label, daysLeft };
    }
  }

  return { label: 'Annual / Public Exam', daysLeft: 90 };
}
