// Puts the finished site together in site/, which is the folder to upload. Vercel runs it after every change.
import fs from 'fs';
import path from 'path';
import CONFIG from './config.js';
import TOWNS from './towns.js';
import ORDER from './order.js';
const root = import.meta.dirname, at = (...p) => path.join(root, ...p);
const SITE = { ...CONFIG }, out = at('site');
// With no address in config.js, the one Vercel gives the project goes into the shared text and the link preview.
if (!SITE.url && process.env.VERCEL_PROJECT_PRODUCTION_URL) SITE.url = 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL;
SITE.url = SITE.url.trim().replace(/\/+$/, ''); if (SITE.url && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(SITE.url)) throw new Error('url in config.js must look like https://example.com');
const FIRST = new Date(SITE.start + 'T00:00:00Z'); if (isNaN(FIRST) || FIRST.toISOString().slice(0, 10) !== SITE.start) throw new Error('start in config.js must be a real date like 2026-12-26');
const DAY = /^\d+\.js$/;
for (const d of ['js', 'fonts', 'days']) fs.mkdirSync(path.join(out, d), { recursive: true });
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = fs.readFileSync(at('src/index.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in SITE)) throw new Error('No ' + k + ' in config.js'); return esc(SITE[k]); }).replace('content="link-preview.jpg">', SITE.url ? `content="${SITE.url}/link-preview.jpg">` : '$&').replace('<meta property="og:image" ', m => (SITE.url ? `<meta property="og:url" content="${SITE.url}">\n` : '') + m)
  // Counting, only when it is switched on: visits, and with a paid plan the game's own moments. Never anything about the person.
  .replace('<script src="js/main.js"></script>', m => !SITE.counts ? m : `<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); }; FA.count = name => va('event', { name });</script>\n<script defer src="${SITE.counts}"></script>\n${m}`);
// Umami, when there is an ID: visits on the addresses in `hosts` only, plus the game's moments as events. Never anything about the person.
const UMAMI = (SITE.umami || '').trim(); if (UMAMI && !/^[0-9a-f-]{36}$/i.test(UMAMI)) throw new Error('umami in config.js must be the website ID from Umami');
const host = (SITE.hosts || []).join(',');
const counted = !UMAMI ? page : page.replace('</head>', `<script defer src="https://cloud.umami.is/script.js" data-website-id="${UMAMI}"${host ? ` data-domains="${host}"` : ''}></script>\n</head>`)
  .replace('<script src="js/main.js"></script>', m => `<script>(function () { // a moment waits up to 30 seconds for Umami's own script
  const before = FA.count, wait = []; let left = 0, on = false;
  function send() { on = false; if (window.umami) wait.splice(0).forEach(name => window.umami.track(name)); else if (left--) { on = true; setTimeout(send, 500); } }
  FA.count = name => { if (before) before(name); wait.push(name); left = 60; if (!on) send(); };
})();</script>\n${m}`);
fs.writeFileSync(path.join(out, 'index.html'), counted);
for (const f of ['style.css', 'icon.png', 'link-preview.jpg', 'fonts/fonts.css', ...fs.readdirSync(at('src/js')).map(f => 'js/' + f)]) fs.copyFileSync(at('src', f), path.join(out, f));
const { lines, go, city, name, description, counts, umami, hosts, ...site } = SITE; fs.rmSync(path.join(out, 'link-preview.png'), { force: true });
fs.writeFileSync(path.join(out, 'js/site.js'), `// Written by build.js from config.js. Change it there.
window.FA = window.FA || {};
FA.SITE = ${JSON.stringify({ plain: name, ...site, name: site.logo, logo: undefined, days: ORDER.length }, null, 2)};
FA.CITY = ${JSON.stringify({ name: city, villain: { lines } })}; // each day's town and its toad arrive on their own
FA.SAY = ${JSON.stringify({ go })};
`);
for (const f of fs.readdirSync(path.join(out, 'days'))) if (DAY.test(f) && +f.slice(0, -3) > ORDER.length) fs.unlinkSync(path.join(out, 'days', f));
// One file per calendar day. The line about tomorrow says New town, New map for an earlier town on a new board, or Next town once the boards come back.
const plays = k => { const t = TOWNS[ORDER[k % ORDER.length] - 1]; if (!t) throw new Error(`order.js: day ${k + 1} asks for a town that isn't in towns.js`); return t; }, first = k => ORDER.indexOf(ORDER[k]) === k;
ORDER.forEach((_, k) => { const { theme, again, ...t } = plays(k), n = plays(k + 1); fs.writeFileSync(path.join(out, 'days', k + 1 + '.js'), `FA.town_of(${k + 1}, ${JSON.stringify({ ...t, next: { town: n.town, issue: n.issue, crest: n.toad.crest, kind: k + 1 === ORDER.length || !first(k + 1) ? 'Next town' : n.again ? 'New map' : 'New town' } })});\n`); });
console.log(`site/ is ready: ${SITE.name}, ${TOWNS.length} towns over ${ORDER.length} days, first day ${SITE.start}`);
