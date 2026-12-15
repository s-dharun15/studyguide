import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { buildYouTubeSearchUrl } from '@/lib/tn-config';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // Require authenticated student session
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please log in to watch video explanations.' },
        { status: 401 }
      );
    }

    const {
      questionId,
      studentClass,
      subjectName,
      termLabel,
      questionText,
      medium = 'English',
    } = await req.json();

    const fallbackSearchUrl = buildYouTubeSearchUrl({
      studentClass,
      subjectName,
      termLabel,
      questionText,
      medium,
    });

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ url: fallbackSearchUrl });
    }

    const keywords = questionText
      .replace(/[^\w\s\u0B80-\u0BFF]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8)
      .join(' ');

    const mediumTag =
      medium === 'Tamil' || subjectName.toLowerCase() === 'tamil'
        ? ' tamil'
        : '';
    const query = `TN class ${studentClass} ${subjectName} ${keywords}${mediumTag}`.trim();

    const apiUrl = new URL('https://googleapis.com');
    apiUrl.searchParams.set('part', 'snippet');
    apiUrl.searchParams.set('type', 'video');
    apiUrl.searchParams.set('maxResults', '1');
    apiUrl.searchParams.set('q', query);
    apiUrl.searchParams.set('key', apiKey);

    const ytRes = await fetch(apiUrl.toString());
    const ytData = await ytRes.json();
    const videoId = ytData?.items?.[0]?.id?.videoId;

    if (!videoId) {
      return NextResponse.json({ url: fallbackSearchUrl });
    }

    const watchUrl = new URL('https://youtube.com');
    watchUrl.searchParams.set('v', videoId);
    const directWatchUrl = watchUrl.toString();

    if (questionId) {
      await supabase
        .from('question_bank')
        .update({ youtube_url: directWatchUrl })
        .eq('id', questionId);
    }

    return NextResponse.json({ url: directWatchUrl });
  } catch (err) {
    console.error('YouTube API Error:', err);
    return NextResponse.json({ error: 'Failed to fetch YouTube video' }, { status: 500 });
  }
}
