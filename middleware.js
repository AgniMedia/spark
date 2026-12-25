// Keeps other days' maps closed: a town's file opens only while its day is being played somewhere on earth.
// Before the first day, only the first town is open. Vercel runs this for every address under /days/, and for any with % or // in it, which could be a disguised one.
import SITE from './config.js';
import TOWNS from './towns.js';
export const config = { runtime: 'nodejs', matcher: ['/days/:path*', '/(.*%.*)', '/(.*//.*)'] };
const HOUR = 36e5, DAY = 24 * HOUR, START = Date.parse(SITE.start + 'T00:00:00Z');
export function open(file, now) {
  // The latest clocks are 12 hours behind, plus 1 hour to finish a game after midnight. The earliest are 14 hours ahead.
  const first = Math.max(0, Math.floor((now - 13 * HOUR - START) / DAY)), last = Math.max(0, Math.floor((now + 14 * HOUR - START) / DAY));
  for (let d = first; d <= last; d++) if (d % TOWNS.length + 1 === file) return true;
  return false;
}
export default function middleware(request) {
  const m = new URL(request.url).pathname.match(/^\/days\/([1-9]\d*)\.js$/);
  if (!m || !open(+m[1], Date.now())) return new Response('Not open yet.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  return new Response(null, { headers: { 'x-middleware-next': '1' } }); // on to the file itself
}
