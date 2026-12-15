import { NextResponse } from 'next/server';

const contributionCalendarUrl = 'https://github.com/users/SobralCybersec/contributions';
const cacheSeconds = 3600;

export async function GET() {
  try {
    const response = await fetch(contributionCalendarUrl, {
      headers: { 'Accept-Language': 'en-US' },
      next: { revalidate: cacheSeconds },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    // Read the total displayed above the public profile's contribution calendar.
    const html = await response.text();
    const totalText = html.match(
      /<h2\b[^>]*\bid="js-contribution-activity-description"[^>]*>\s*(\d+(?:,\d{3})*)\s+contributions?\s+in the last year\s*<\/h2>/i,
    )?.[1];
    const total = totalText === undefined ? NaN : Number(totalText.replaceAll(',', ''));
    if (!Number.isSafeInteger(total)) throw new Error('GitHub contribution total missing');

    return NextResponse.json(
      { total },
      { headers: { 'Cache-Control': `public, s-maxage=${cacheSeconds}, stale-while-revalidate=86400` } },
    );
  } catch (error) {
    console.warn('[github/contributions]', error);
    return NextResponse.json(
      { total: null },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
