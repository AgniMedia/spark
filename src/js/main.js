// The game itself: state, timing, layout and input. Everything visible is drawn on one canvas;
// real buttons sit invisibly on top of it, so keyboards and screen readers work as usual.
(function (FA) {
  const K = FA.kit, T = FA.town, P = FA.paper, R = FA.rules, V = FA.scenes, A = FA.sound, { INK, clamp, ease, out, text, round, oval, box, mix, rnd } = K;
  const $ = i => document.getElementById(i), cv = $('c'), ui = $('ui'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let c = cv.getContext('2d'); // the canvas being drawn on: the screen, or one of its layers
  let TOWN = null, B = null, DATE = '', waiting = false; // today's town, its board, the day it belongs to, and whether a newer one is out
  const says = () => ({ ...LORD.lines, ...TOWN.toad.says });
  const LORD = FA.CITY.villain, KIND = i => FA.folk.KINDS[(i % 5 + (i / 5 | 0) * 2) % 6];
  const BASE = [0, -56, -39, -22], HB = T.SLAB;
  const still = () => calm.matches;

  /* ---------- what is remembered on this device ---------- */
  const blank = () => ({ opened: false, learned: false, taught: false, mute: false, days: {} });
  let save = blank();
  const read = () => { save = blank(); try { save = Object.assign(blank(), JSON.parse(localStorage.getItem(FA.SITE.save) || '{}')); } catch (e) {} };
  const keep = () => { try { localStorage.setItem(FA.SITE.save, JSON.stringify(save)); } catch (e) {} };
  read();
  // Each day remembers the map it was played on. If that map has changed since, the day starts fresh and keeps the stars it had (was).
  const day = () => { const d = save.days[DATE], map = TOWN.layout.join(''); if (d && d.town === TOWN.id && d.tries && d.map === map) return d; return save.days[DATE] = { town: TOWN.id, map, tries: [], lit: false, was: d && d.tries ? starsOf(d) : 0 }; };
  const starsOf = d => 'stars' in d ? d.stars : Math.max(d.was || 0, ...d.tries.map(t => !d.map && t.fell && t.pct >= 75 && t.pct < 83 ? 2 : R.stars(t))); // days without a map were played when 75% was 2 stars
  const played = () => Object.values(save.days).filter(d => 'stars' in d || d.tries.length || d.was);

  /* ---------- one town a day, by the player's own clock ---------- */
  const clock = () => new Date(FA.clock ? FA.clock() : Date.now());
  const key = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const number = k => Date.UTC(...k.split('-').map((n, i) => i === 1 ? n - 1 : +n)) / 864e5; // whole days, whatever the clocks do in spring and autumn
  const today = () => { const k = key(clock()); return k < FA.SITE.start ? FA.SITE.start : k; }; // before the first day, everyone gets the first town, and it counts for that day
  const loaded = {}, asked = {}; FA.town_of = (k, t) => { loaded[k] = t; };
  function fetchTown(k) { // only today's file is ever asked for
    if (loaded[k]) return Promise.resolve(loaded[k]);
    return asked[k] = asked[k] || new Promise((yes, no) => { const e = document.createElement('script'), fail = () => { delete asked[k]; e.remove(); no(new Error('no town')); }; e.src = `days/${k}.js`; e.onload = () => loaded[k] ? yes(loaded[k]) : fail(); e.onerror = fail; document.head.append(e); });
  }
  // A game left half way through may be finished until one in the morning, and still counts for the day it began.
  // A win ends the day's game, unless the player went for 3 stars: then stop is false, or the last try was a miss.
  const ended = d => d.tries.some(t => t.fell) && d.stop !== false && d.tries[d.tries.length - 1].fell;
  const unfinished = d => !!(d && d.tries && d.map && !d.stop && (d.tries.length || (d.sp || []).length) && !(d.lit || ended(d) || d.tries.some(t => t.pct === 100) || d.tries.length >= R.TRIES && d.tries.some(t => t.fell)));
  const late = () => { const n = clock(), y = key(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1)); return n.getHours() < 1 && unfinished(save.days[y]) ? y : ''; };
  const dayToPlay = () => late() || today();
  async function deal() { // puts today's town on the table
    const d = dayToPlay(), n = FA.SITE.days, k = ((number(d) - number(FA.SITE.start)) % n + n) % n + 1, t = await fetchTown(k); if (dayToPlay() !== d) return deal();
    for (const q in save.days) if (number(q) < number(today()) - 1 && save.days[q].tries) { if (save.days[q].tries.length || save.days[q].was) save.days[q] = { town: save.days[q].town, stars: starsOf(save.days[q]) }; else delete save.days[q]; } // past days keep only their stars
    TOWN = t; FA.toad = t.toad; B = R.board(t); DATE = d; waiting = false; keep();
  }
  let turning = false;
  async function turn(play) { if (turning) return; turning = true; try { await deal(); mode = 'day'; dawn = 0; clear(); measure(); if (play) begin(); } catch (e) { go('lost'); } turning = false; }
  // Midnight. A game already under way may be finished, and counts for the day it began; anything else moves on.
  function midnight(back) {
    if (turning || !DATE || mode === 'clip' || scene === 'lost' || today() === DATE) return;
    if (scene === 'opening' || scene === 'title') return turn(false);
    if (phase === 'burn' || phase === 'show' || back && late() === DATE) return;
    if (back || scene === 'play' && mode === 'day' && phase === 'plan' && !sp.length && !day().tries.length) return turn(true);
    if (scene === 'page' && !waiting) { waiting = true; refresh(); }
  }
  const won = () => day().tries.some(t => t.fell), perfect = () => day().tries.some(t => t.out === B.homes), closed = () => day().lit || perfect() || won() && spent(), spent = () => day().tries.length >= R.TRIES;
  const best = () => day().tries.reduce((a, b) => !a || b.out > a.out || b.out === a.out && b.fell && !a.fell ? b : a, null);
  // When a town was cleared, only a clearing try can be the best one shown.
  const shown = () => won() ? day().tries.filter(t => t.fell).reduce((a, b) => !a || b.out > a.out ? b : a, null) : best();
  const result = () => ({ town: TOWN, won: won(), tries: day().tries, best: shown(), day: number(DATE) - number(FA.SITE.start) + 1 });
  // The moments that are counted, each at most once per device and day: spark_1, finish, win, stars_3, share_tap, back_d1, streak_7.
  // Only the name goes out, because Umami counts every extra detail as one more event. What was sent today is kept beside the save, never in it.
  let told = { day: '', names: [] };
  function count(name) {
    const k = FA.SITE.save + '-counts'; try { const t = JSON.parse(localStorage.getItem(k)); if (t && Array.isArray(t.names)) told = t; } catch (e) {}
    if (told.day !== DATE) told = { day: DATE, names: [] }; if (told.names.includes(name)) return; told.names.push(name);
    try { localStorage.setItem(k, JSON.stringify(told)); } catch (e) {} try { FA.count && FA.count(name); } catch (e) {}
  }
  const daysInARow = () => { let n = 1; for (let k = number(DATE) - 1; ; k--, n++) { const d = save.days[new Date(k * 864e5).toISOString().slice(0, 10)]; if (!d || !('stars' in d || (d.tries || []).length || d.was || (d.sp || []).length)) return n; } };

  /* ---------- state ---------- */
  let W = 0, H = 0, L = {}, scene = 'play', mode = 'day', phase = 'plan', now = 0, since = 0, sceneT = 0;
  let sp = [], left = [], heat = [], balls = [], bits = [], hopper = null, finAt = 0, freeAt = [], bot = [], homeAt = [], jobs = [], fellAt = 0, dawn = 0, dawnTo = 0, look = 'smug', line = '', said = 0, shake = 0, stampOn = null, status = '', lesson = 0, lessonAt = 0, pct = 0, marks = [], crowd = [], slide = 0, toast = null, dropAt = {}, busy = 0, fast = 1, ablaze = [], popAt = [], cool = 0;
  const later = (ms, fn) => jobs.push({ at: now + ms, fn });
  const free = i => freeAt[i] > 0, freed = () => freeAt.filter((f, i) => f && i !== B.house).length;
  const speak = (l, k) => { if (line !== l) said = now; line = l; look = k; };
  const say = (s, heard = s) => { status = s; const e = $('live'); if (e.textContent !== heard) e.textContent = heard; }; // screen readers can't see the stars

  function clear(keepSparks) { // the board, back to night
    phase = 'plan'; if (!keepSparks) sp = []; left = [...B.need]; heat = Array(25).fill(0); balls = []; bits = []; hopper = null; finAt = 0; blastAt = 0; freeAt = Array(25).fill(0); bot = left.map(n => BASE[n]); jobs = [];  homeAt = Array(25).fill(0); fellAt = 0; dawnTo = 0; stampOn = null; pct = 0; aim = -1; marks = []; crowd = []; dropAt = {}; fast = 1; ablaze = []; popAt = Array(25).fill(-1e9); speak(says().smug, 'smug');
  }
  const planLine = () => mode === 'practice' ? 'Practice. Today’s result stays as it is.' : mode === 'day' && won() ? 'The biggest fire isn’t always best.' : 'Tap a home to see who it would free.';
  // A winner with tries left chooses: share now, or go for 3 stars. day().stop remembers that they chose to share.
  const canGo = () => mode === 'day' && won() && !closed();
  function tell(r) { // the line under the board after a win
    const n = B.homes - r.out, over = closed(), S = `${P.plural(R.stars(r), 'star')}. `, T3 = `${left3() === 1 ? '1 try' : left3() + ' tries'} left`;
    if (!n) say('3 stars. Everyone is free.'); else if (n < 4) { const l = `${buried(r)}${over ? '' : ` ${T3}.`}`; say(l, S + l); } else say(`${S}${n} neighbors still buried${over ? '' : `, ${T3}`}.`);
  }
  const goOn = () => { day().stop = false; keep(); };
  const starred = () => { const s = R.stars(shown() || {}); return `${s} star${s === 1 ? '' : 's'}`; }, left3 = () => R.TRIES - day().tries.length;
  const hintAt = () => !save.taught && mode === 'day' && phase === 'plan' && !sp.length && TOWN.hint ? (TOWN.hint[0] - 1) * 5 + TOWN.hint[1] - 1 : -1; // the very first game only
  const below = i => i < 20 && !(i > 4 && (i / 5 | 0) + 1 === (B.house / 5 | 0) && Math.abs(i % 5 - B.house % 5) < 2); // the hint sits under its home, unless it would cover the mansion or the try boxes
  const beside = i => { const h = B.house % 5, d = h - i % 5, on = i < 5 && B.house > 4 && B.house < 10; return [on && d === -1 ? L.bx + (h + 1) * L.tw + 3 : L.x + 4, on && d === 1 ? L.bx + h * L.tw - 3 : L.x + L.cw - 4]; }; // a hint in the top row can't move up onto the toad's name, so it slides away from the mansion
  // One to three homes still buried are named. More than that is a number.
  const buried = r => { const l = r.free.flatMap((f, i) => f || i === B.house ? [] : [FA.folk.NAMES[i]]), z = l.pop(); return `${l.length ? `${l.join(', ')} and ${z} are` : `${z} is`} still buried.`; };
  const stands = r => { const n = R.FALL - r.out; return n < 5 ? `So close! ${n} more ${n === 1 ? 'home' : 'homes'} would have burned it.` : `The mansion still stands. It needed ${n} more homes.`; };
  // The town as it stood at the end, for anyone coming back later.
  function restore() { clear(); const f = won() ? shown().free : Array(25).fill(true); left = B.need.map((n, i) => f[i] ? 0 : n); bot = left.map(n => BASE[n]); f.forEach((v, i) => { if (v && i !== B.house) { freeAt[i] = -1; } }); freeAt = f.map(v => v ? 1 : 0); homeAt = [...freeAt]; outAt = 1; fellAt = 1; now = Math.max(now, 6000); dawn = dawnTo = 1; phase = 'done'; line = ''; crowd = f.flatMap((v, i) => v && i !== B.house ? [{ kind: KIND(i), at: 0 }] : []); pct = R.score(B, freed()); if (day().lit && !won()) marks = B.solution.map((i, k) => ({ i, n: k + 1, at: 0 })); }

  /* ---------- playing ---------- */
  function tap(i) {
    A.wake(); if (scene !== 'play') return; if (phase === 'burn' || phase === 'show') { fast = 2.4; return; } // a tap on the board hurries the fire
    if (phase === 'done') { if (mode === 'day' && (spent() || won())) return; again(); } // a winner chooses with the buttons, so a hurried tap can't wipe the win
    if (i === B.house) { A.croak(); say(`The mansion can’t take a spark. Free ${R.FALL} homes to burn it.`); shake = still() ? 0 : 2; return refresh(); }
    if (free(i)) { A.no(); say('That home is already free. Tap one with bills.'); return refresh(); }
    if (sp.length >= R.SPARKS) return; if (aim === i) { say(frees()); return refresh(); } // only the button lights it
    // A tap shows every home this spark would free, in the order the fire reaches them. The mansion's own fall stays a surprise.
    aim = i; aimAt = now; ghost = Array(25).fill(-1); const f = freeAt.map(Boolean); for (let w = [i], r = 0; w.length; r++) { w.forEach(j => { f[j] = true; ghost[j] = r; }); w = []; for (let j = 0; j < 25; j++) if (!f[j] && j !== B.house && R.NEAR[j].filter(k => f[k]).length >= B.need[j]) w.push(j); }
    A.lift(); buzz(6); say(frees()); refresh();
  }
  let aim = -1, aimAt = 0, ghost = [];
  const frees = () => { const n = ghost.filter(g => g >= 0).length; return `This spark would free ${n} ${n === 1 ? 'home' : 'homes'}.`; };
  const glowsNow = i => phase === 'plan' && aim >= 0 && ghost[i] >= 0 && (still() || now - aimAt > ghost[i] * 95);
  // The button: one press, one spark, one fire. The next spark waits until this fire is out.
  function light1(i) { aim = -1; fast = 1; sp.push(i); dropAt[i] = now; A.place(sp.length); buzz(8); jot(); phase = 'burn'; if (mode === 'day') { count('spark_1'); const n = daysInARow(); if (n > 1) count('back_d1'); if (n === 7) count('streak_7'); } if (mode === 'day' || mode === 'practice') { save.taught = true; keep(); } if (toGo() === R.FALL) speak(says().smug, 'oneeye'); say(sp.length < 2 ? 'Watch the fire spread.' : 'The fire is spreading.'); refresh(); later(still() ? 0 : 260, () => { A.strike(); kindle([i]); }); }
  const toGo = () => Math.max(0, R.FALL - freed());
  const between = n => { const l = R.SPARKS - sp.length, t = toGo(); say(t ? n && sp.length === 1 && !day().tries.length ? `${n} freed, ${t} to go. Tap another home.` : `${n ? `${n} ${n === 1 ? 'home' : 'homes'} freed. ` : ''}${t} more to burn the mansion.` : `The mansion is down! ${B.homes - freed()} ${B.homes - freed() === 1 ? 'home' : 'homes'} left to free.`); };
  function again() { clear(); jot(); say(planLine()); refresh(); }
  function ignite() { phase = 'burn'; A.strike(); kindle([...sp]); refresh(); } // the clip lights all three at once
  /* The burn. This is the first prototype's fire, number for number, measured in S, the width of one tile.
     Every home that has enough burned neighbors goes in the same instant, and so does the mansion. Each one throws a fireball
     at every neighbor still standing, and what those heat goes in the next wave, a little sooner every time.
     A pile burns, sinks and is gone, and the home behind it lights up at once, so the light follows the fire across town.
     The result is the same as R.burn: a home goes free when as many neighbors have gone free as its number says. */
  const gap = r => Math.max(170, 360 - r * 15), TICK = 8, ESCAPE = 2100; // TICK: the prototype waited for the next screen refresh, about half of one each time
  function forecast(lit) { // from the town as it stands, with these homes lit
    const done = {}, waves = []; freeAt.forEach((f, i) => { if (f) done[i] = -1; }); let t = 0, hit = [...lit], out = freed();
    for (let r = 0; hit.length; r++) {
      hit.forEach(i => { done[i] = r; if (i !== B.house) out++; }); waves.push({ at: t, hit, fly: gap(r) * .7 }); t += gap(r + 1) + TICK;
      hit = []; for (let i = 0; i < 25; i++) if (done[i] === undefined && (i === B.house ? out >= R.FALL : R.NEAR[i].filter(j => done[j] !== undefined).length >= B.need[i])) hit.push(i);
    }
    return { waves, end: t };
  }
  let before = 0, tickAt = -1e9;
  function kindle(lit) {
    before = freed(); const f = forecast(lit); f.waves.forEach((w, r) => later(w.at, () => catchFire(w, r))); later(f.end, finish);
  }
  const buzz = p => { try { if (!still() && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  function catchFire(w, r) {
    const n = w.hit.length;
    w.hit.forEach(i => {
      freeAt[i] = now || 1; if (i === B.house) burst(i); else for (let q = 0; left[i] > 0; q++) torch(i, r ? 0 : 18, q * 85, true); R.NEAR[i].forEach(j => { if (!freeAt[j] && !w.hit.includes(j)) balls.push({ a: i, b: j, t: 0, d: w.fly }); });
      if (i === B.house) { const [x, y] = foot(i); fellAt = now || 1; hopper = { x, y, t: 0, d: x > W / 2 + 1 ? -1 : 1 }; A.fall(); if (!still()) shake = 12; buzz([40, 50, 90]); say(`${R.FALL} homes are free. There goes the mansion!`); }
    });
    pct = R.score(B, freed()); tickAt = now; A.wave(r, n); if (!w.hit.includes(B.house)) buzz(9); if (!still()) shake = Math.max(shake, Math.min(7, 1.5 + n * 1.3));
    const s = says(); fellAt ? speak(s.leaving, 'panic') : pct < 30 ? speak(s.whiff, 'oneeye') : pct < 60 ? speak(s.worried, 'worry') : speak(s.panicking, 'panic');
  }
  const span = (a, b) => a + Math.random() * (b - a);
  function flame(X, Y, k = 1, back = false) { const S = L.tw; if (bits.length < 620) bits.push({ x: X + span(-.28, .28) * S * k, y: Y, vx: span(-.012, .012) * S, vy: -span(.05, .12) * S, l: 0, m: span(260, 620), r: span(.2, .4) * S * k, k: 0, back }); }
  function paper(X, Y, v = 1) { const S = L.tw; bits.push({ x: X, y: Y, vx: span(-.1, .1) * S * v, vy: -span(.1, .32) * S * v, l: 0, m: span(700, 1900), r: span(1.4, 3.6), k: 2 }); }
  function burst(i) { if (still()) return; const S = L.tw, [X, Y] = foot(i), n = i === B.house ? 3 : 1; for (let k = 0; k < 12 * n; k++) flame(X, Y - span(0, .45) * S, 1.1); for (let k = 0; k < 7 * n; k++) paper(X, Y - .3 * S, n > 1 ? 1.6 : 1); }
  /* One bill burning. The top bill of a pile catches where the fireball touched it (x0), and a glowing edge eats across the paper
     until it is gone. Whole sheets tear off and burn in the air. The number drops by one as the bill catches. */
  /* A home's last bill, and the whole pile of a sparked home, drops to the doorstep first and burns big, in front of its own flames.
     Any other bill burns small, up where it is held, so the fire never covers the neighbor above. */
  const CHAR = 480;
  function torch(i, x0, wait = 0, whole = false) {
    if (!left[i]) return; left[i]--; popAt[i] = now + wait; if (still()) return; const low = whole || !left[i];
    ablaze.push({ i, k: left[i], x0, at: now + wait + (low ? 90 : 0), born: now, low, reach: 50 + Math.abs(x0) }); const [X, Y] = foot(i), S = L.tw, top = Y - (low ? .4 : .62) * S;
    for (let q = 0; q < (low ? 3 : 2); q++) bits.push({ x: X + (x0 * .5 + span(-26, 26)) * L.u, y: top, vx: span(-.05, .05) * S, vy: -span(.08, .17) * S, l: -wait - 60 - q * 90, m: span(560, 820), r: span(.12, .17) * S, k: 3, c: left[i], a: span(-.6, .6), w: span(-.006, .006) });
    for (let q = 0; q < 4; q++) paper(X + x0 * L.u, top, .8);
    if (low) for (let q = 0; q < 7; q++) flame(X, Y - span(.1, .4) * S, 1.05, true); // it catches with a whoomph, behind the paper
  }
  const eaten = b => ease(clamp((now - b.at) / CHAR)) * b.reach; // how far the glowing edge has travelled from x0
  // Moves everything that is in the air, and keeps each burning pile, the mansion and the balcony alight.
  function smolder(dt) {
    const S = L.tw, q = dt / 60;
    for (const f of balls) { f.t += dt; if (f.t >= f.d) { heat[f.b]++; if (f.b !== B.house && !freeAt[f.b]) { const d = f.a % 5 - f.b % 5; torch(f.b, d ? d * 43 : 0); A.crackle && A.crackle(); } } } balls = balls.filter(f => f.t < f.d); if (hopper && (hopper.t += dt) > ESCAPE) hopper = null;
    ablaze = ablaze.filter(b => now - b.at < CHAR); cool += ((phase === 'burn' ? 1 : 0) - cool) * Math.min(1, dt / 350);
    for (const p of bits) { p.l += dt; if (p.l < 0) continue; p.a += (p.w || 0) * dt; p.x += p.vx * q * 3; p.y += p.vy * q * 2.2; if (p.k === 2) p.vy += .004 * S * q; } bits = bits.filter(p => p.l < p.m);
    if (still() || scene !== 'play') return; const often = dt / (1000 / 60);
    if (fellAt && now - fellAt < 3200 && Math.random() < .5 * often) { const [X, Y] = foot(B.house); flame(X, Y - span(0, .4) * S, 1); }
    for (const b of ablaze) { const e = now < b.at ? 0 : eaten(b), [X, Y] = foot(b.i), top = Y + (billY(b) - HB / 2) * L.u;
      if (b.low && Math.random() < .5 * often) flame(X, Y - span(.12, .4) * S, .95, true);
      for (const x of [b.x0 - e, b.x0 + e]) if (Math.abs(x) < 44 && Math.random() < .8 * often) { flame(X + x * L.u, top, b.low ? .42 : .3); if (Math.random() < .3) paper(X + x * L.u, top, .6); } }
    const p = torn(); if (p > 0 && p < 1) for (let k = 0; k < 3; k++) if (Math.random() < often) { const X = span(0, L.bw), e = T.edge(X, L.sy, L.sh, p); if (e > L.sy - 8 && e < L.sy + L.sh + 8) { flame(L.bx + X, e, .5); if (k < 2) paper(L.bx + X, e, 1.4); } }
  }
  const torn = () => !finAt ? 0 : still() ? 1 : clamp((now - finAt - 300) / 1900); // how much of the balcony has burned away
  // After the last wave. On a win the balcony burns away, the morning is behind it, and everyone cheers with a torch in hand.
  // After a miss, the result waits until the last bill and the last flame are gone.
  const alight = () => balls.length || ablaze.length || bits.some(p => !p.k || p.k === 3 && p.l < p.m * .7 && p.y > L.sy);
  // The grand finale, only when every home is free: once the last spark's fire is out, the mansion's ruin goes up again, and the blast rolls out across the town.
  // Every freed home throws its last bills into the sky as it passes. Only paper burns.
  const grand = () => fellAt && freed() === B.homes;
  const ROLL = 150, FINALE = 1250; let blastAt = 0;
  const away = i => Math.hypot(i % 5 - B.house % 5, (i / 5 | 0) - (B.house / 5 | 0));
  function finale() {
    const S = L.tw, [mx, my] = foot(B.house); blastAt = now; shake = 13; A.finale(); buzz([60, 40, 120]);
    for (let k = 0; k < 46; k++) flame(mx + span(-.3, .3) * S, my - span(0, .7) * S, 1.9);
    for (let k = 0; k < 34; k++) paper(mx, my - .3 * S, 2.1);
    freeAt.forEach((f, i) => { if (!f || i === B.house) return; later(away(i) * ROLL, () => { const [X, Y] = foot(i); popAt[i] = -1e9; bits.push(...[0, 1, 2, 3].map(q => ({ x: X + span(-.25, .25) * S, y: Y - .6 * S, vx: span(-.05, .05) * S, vy: -span(.1, .21) * S, l: -q * 70, m: span(1000, 1700), r: span(.13, .19) * S, k: 3, c: (i + q) % 3, a: span(-.6, .6), w: span(-.007, .007) }))); for (let q = 0; q < 4; q++) flame(X, Y - span(.8, 1.05) * S, .75); for (let q = 0; q < 7; q++) paper(X, Y - .7 * S, 1.7); shake = Math.max(shake, 5); }); });
  }
  function blast() { // the ring of light that rolls out from the ruin
    const t = blastAt ? (now - blastAt) / 1000 : 1; if (t >= 1 || t < 0) return; const [x, y] = foot(B.house), S = L.tw, r = (.4 + ease(t) * 6) * S, g = c.createRadialGradient(x, y - S * .4, Math.max(1, r * .62), x, y - S * .4, r);
    g.addColorStop(0, 'rgba(255,170,60,0)'); g.addColorStop(.75, `rgba(255,190,90,${.5 * (1 - t)})`); g.addColorStop(1, 'rgba(255,120,30,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }
  function finish(finaleDone) {
    if ((!fellAt || !still() && now - fellAt < 1500) && alight() || grand() && finaleDone !== true && ablaze.length) return later(50, finish); // the finale waits for the last bill, not for the mansion
    if (mode !== 'clip' && sp.length < R.SPARKS && freed() < B.homes) { // sparks left: on with the next one
      if (mode === 'solution') return later(350, nextSpark); phase = 'plan'; fast = 1; between(freed() - before); return refresh();
    }
    if (grand() && finaleDone !== true && mode !== 'clip' && !still()) { fast = 1; finale(); return later(FINALE, () => finish(true)); }
    const r = { pct, out: freed(), fell: !!fellAt, free: freeAt.map(Boolean), sparks: [...sp] }, wait = fellAt ? 3900 : 500;
    if (fellAt) {
      finAt = now; A.tune(); later(300, () => { dawnTo = 1; A.cheer(); freeAt.forEach((f, i) => { if (!f || i === B.house) return; homeAt[i] = now + (still() ? 0 : Math.hypot(i % 5 - B.house % 5, (i / 5 | 0) - (B.house / 5 | 0)) * 125); crowd.push({ kind: KIND(i), at: homeAt[i] + 80 }); }); });
      later(2300, () => { stampOn = { s: r.pct === 100 ? 'SYSTEM BURNED' : 'SENT PACKING!', at: now }; }); later(2430, () => { A.stamp(); buzz(45); if (!still()) shake = 11; });
    }
    if (mode === 'clip') { phase = 'done'; return refresh(); }
    phase = 'show';
    if (mode === 'day') {
      day().tries.push(r); day().sp = []; delete day().stop; keep(); if (r.fell || spent()) count('finish'); if (r.fell) count('win'); if (r.out === B.homes) count('stars_3');
      if (r.fell) {
        tell(r); later(wait, () => { phase = 'done'; page(); }); return refresh(); // every win ends on the results page, once the stamp has landed
      }
      speak(says().playerFails, 'smug'); A.croak();
      if (won()) { say(`The mansion stood this time. You keep your ${starred()}.`); if (spent()) return later(1500, () => { phase = 'done'; page(); }), refresh(); }
      else if (spent()) { say(`${best().pct}% of homes freed. The system cheated.`); later(450, () => { stampOn = { s: 'THE SYSTEM CHEATED', at: now }; A.stamp(); shake = still() ? 0 : 7; }); }
      else say(stands(r));
      phase = 'done'; return refresh();
    }
    if (mode === 'solution') { day().lit = true; keep(); say('Everyone is free. The toad flees anyway.'); later(wait + 300, () => { phase = 'done'; mode = 'day'; page(); }); return refresh(); }
    later(r.fell ? wait : 300, () => { phase = 'done'; refresh(); }); say(r.fell ? r.out === B.homes ? 'Mansion burned. Everyone is free.' : `Mansion burned. ${B.homes - r.out < 4 ? buried(r) : `${r.pct}% of homes freed.`}` : stands(r)); if (!r.fell) speak(says().playerFails, 'smug'); refresh();
  }
  function nextSpark() { const i = B.solution[sp.length]; if (free(i)) { sp.push(i); return sp.length < R.SPARKS ? nextSpark() : finish(); } sp.push(i); dropAt[i] = now; marks.push({ i, n: sp.length, at: now }); A.place(sp.length); later(500, () => { A.strike(); kindle([i]); }); }
  function solve() { clear(); mode = 'solution'; phase = 'show'; speak(says().playerFails, 'smug'); say('Three sparks, one at a time.'); refresh(); later(500, nextSpark); }
  function practice() { mode = 'practice'; go('play'); clear(); say(planLine()); refresh(); }


  /* ---------- moving between screens ---------- */
  function go(s) { scene = s; sceneT = 0; since = now; refresh(); }
  function page() { if (!day().tries.length) return; stampOn = null; slide = still() ? 1 : 0; A.paper(); go('page'); }
  function stopHere() { A.tap(); day().stop = true; keep(); page(); }
  function onward() { A.tap(); if (waiting && (clock().getHours() > 0 || number(today()) - number(DATE) > 1)) return turn(true); // too late for yesterday
    goOn(); day().sp = []; retry(); }
  function settle(list) { clear(); sp = [...list]; const f = Array(25).fill(false); for (let w = [...sp]; w.length; w = R.nextWave(B, f)) w.forEach(i => { f[i] = true; }); if (sp.length) f.forEach((v, i) => { if (v) { freeAt[i] = 1; left[i] = 0; } else if (i !== B.house) left[i] -= R.NEAR[i].filter(j => f[j]).length; }); if (f[B.house]) fellAt = 1; now = Math.max(now, 6000); bot = left.map(n => BASE[n]); pct = R.score(B, freed()); }
  // Back to a try that was left half way. If its last spark was already lit, the try ends here and counts.
  function resume() { settle(day().sp || []); if (sp.length && (sp.length >= R.SPARKS || freed() >= B.homes)) { phase = 'burn'; say('The fire is spreading.'); return later(400, finish); } sp.length ? between(sp.length === 1 ? freed() : 0) : say(planLine()); }
  function retry() { mode = 'day'; go('play'); resume(); refresh(); }
  function missed() { const past = Object.keys(save.days).filter(d => d < DATE).sort().pop(); if (past && !day().tries.length && number(DATE) - number(past) > 1) hint('The revolution missed you.'); }
  function begin() { A.wake(); if (!save.learned) return FA.howto.card(() => { settled(); save.learned = true; keep(); begin(); }); save.opened = true; keep(); mode = 'day'; if (closed() || day().stop) { restore(); return page(); }
    if (canGo() && day().stop === undefined) { restore(); return page(); } // left before choosing
    if (day().tries.length && !spent()) return retry(); clear(); go('play'); missed(); if (spent()) { phase = 'done'; speak(says().playerFails, 'smug'); say(`${best().pct}% of homes freed. The system cheated.`); } else resume(); refresh(); }

  /* ---------- sharing ---------- */
  const link = () => FA.SITE.url && FA.SITE.url + '/p'; // vercel.json opens the game at /p, so visits from shared results can be counted
  const hint = s => { toast = { s, at: now }; $('live').textContent = s; };
  async function copy(s) { try { await navigator.clipboard.writeText(s); return true; } catch (e) {} const a = $('words'); a.focus(); a.select(); try { return document.execCommand('copy'); } catch (e) { return false; } }
  async function share() {
    const s = P.words(result(), link()); count('share_tap');
    if (navigator.share) try { await navigator.share({ text: s }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    $('words').value = s; $('sheet').hidden = false; $('note').textContent = await copy(s) ? 'Copied. Paste it into any chat.' : 'Select the text to copy it.'; $('shut').focus();
  }

  /* ---------- layout ---------- */
  let btns = [], nodes = new Map();
  // Browsers keep quiet until the first tap, so a new player can't hear the match in the opening. It strikes again on Start.
  // To take this out, delete this line and its one call.
  let struck = -1e9; const firstStrike = () => { A.wake(); if (now - struck > 2500) A.strike(); };
  function measure() {
    const r = $('app').getBoundingClientRect(); W = Math.max(300, Math.round(r.width)); H = Math.max(420, Math.round(r.height)); const d = Math.min(2, window.devicePixelRatio || 1); K.density(d); cv.width = W * d; cv.height = H * d; L = { d }; layers = {};
    const cw = Math.min(W, 560, Math.max(320, H * .7)), clip = mode === 'clip', head = clip ? 6 : 50, foot = clip ? 6 : H < 600 ? 150 : 166, rest = H - head - foot, stageMin = clamp(H * .15, 78, 150);
    L.cw = cw; L.x = (W - cw) / 2; let bw = cw - 12, th = Math.min(bw / 5, (rest - stageMin - 8) / 5); if (bw / 5 > th * 1.17) bw = th * 5 * 1.17; L.bw = bw; L.tw = bw / 5; L.th = th; L.bh = th * 5; L.bx = (W - bw) / 2;
    L.sh = Math.min(190, rest - L.bh - 8); const spare = rest - L.bh - 8 - L.sh; L.sy = head + spare * .4; L.by = L.sy + L.sh + 8; L.u = Math.min(L.tw, L.th) / 100; L.row = L.by + L.bh + 8 + spare * .3; L.stat = L.row + (H < 600 ? 46 : 52); L.act = H - 60; L.head = 4;
    // board pictures: the street by night and the same street lit
    const make = on => { const q = document.createElement('canvas'); q.width = Math.ceil(L.bw * d); q.height = Math.ceil((L.bh + 6) * d); const g = q.getContext('2d'); g.scale(d, d); g.translate(0, 6); for (let i = 0; i < 25; i++) { if (i === B.house) continue; g.save(); g.translate(i % 5 * L.tw, (i / 5 | 0) * L.th); g.scale(L.tw / 100, L.th / 100); T.house(g, i, on); g.restore(); } return q; };
    L.night = make(false); L.lit = make(true); prepare(); refresh();
  }
  const foot = i => [L.bx + (i % 5 + .5) * L.tw, L.by + ((i / 5 | 0) + .93) * L.th];

  // Remembers the sparks already used, and the stars they have earned, in case the player leaves before the try is over.
  const jot = () => { if (mode === 'day') { const d = day(); d.sp = [...sp]; if (sp.length) d.was = Math.max(d.was || 0, R.stars(R.burn(B, sp))); keep(); } };
  function refresh() { // which buttons exist right now
    btns = []; busy = 40; const add = (id, label, x, y, w, h, fn, o = {}) => btns.push({ id, label, x, y, w, h, fn, ...o });
    const x = L.x + 8, w = L.cw - 16, playing = scene === 'play';
    if (mode === 'clip') { add('replay', 'Play the burn again', 0, 0, W, H, () => clipPlay(), { look: 'none' }); return sync(); }
    if (scene === 'opening') { add('skip', 'Skip the opening', 0, 0, W, H, () => { A.wake(); go('title'); }, { look: 'none' }); return sync(); }
    if (scene === 'title') { add('start', save.opened ? 'Back to town' : 'Start', W / 2 - Math.min(150, w / 2), H - 78, Math.min(300, w), 56, () => { if (!save.opened) firstStrike(); begin(); }, { look: 'main' }); return sync(); }
    add('sound', A.on ? 'Sound is on. Mute' : 'Sound is off. Turn it on', L.x + L.cw - 52, L.head, 44, 42, () => { A.on = !A.on; save.mute = !A.on; keep(); refresh(); }, { look: 'icon', icon: A.on ? 'on' : 'off' });
    if (scene === 'play') add('rules', 'How to play', L.x + L.cw - 102, L.head, 44, 42, () => { A.tap(); FA.howto.card(settled); }, { look: 'dark', px: 20, sign: '?', off: phase === 'burn' || phase === 'show' });
    if (scene === 'lost') { add('main', 'Try again', x, L.act, w, 52, () => { A.tap(); start(); }, { look: 'main' }); return sync(); }
    if (scene === 'page') {
      const more = []; if (!won()) more.push(['prac', 'Practice this town', () => { A.tap(); practice(); }, 'dark']); if (canGo()) more.push(['go3', 'Go for 3 stars', onward, waiting ? 'dark' : 'gold']); if (waiting) more.push(['new', 'Play today’s town', () => { A.tap(); turn(true); }, 'gold']);
      const pair = H < 600 && more.length > 1, rows = pair ? 1 : more.length, ps = H - 60 - rows * 50, h = (w - 8) / 2;
      L.tom = ps - 74; const top = 52, ph = L.tom - top - 8; L.res = [x, top, w, ph];
      add('share', 'Share', x, ps, w, 52, share, { look: 'main' });
      more.forEach(([id, label, f, look], k) => add(id, label, pair && k ? x + h + 8 : x, ps + 58 + (pair ? 0 : k * 50), pair ? h : w, 44, f, { look, px: 17 }));
      return sync();
    }
    for (let i = 0; i < 25; i++) add('t' + i, tileLabel(i), L.bx + i % 5 * L.tw, L.by + (i / 5 | 0) * L.th, L.tw, L.th, () => tap(i), { look: 'none' });
    const a = phase === 'done' && canGo() ? (w - 8) / 2 : w * .3, m = w - a - 8, n = R.SPARKS - sp.length; let L1 = null, L2;
    if (phase === 'plan' || phase === 'burn' && !fellAt) { L2 = aim >= 0 ? [FA.SAY.go, () => light1(aim)] : [`${n} ${n === 1 ? 'spark' : 'sparks'} left`, null, true]; if (canGo() && !sp.length) L1 = ['Results', stopHere]; if (mode === 'practice' && !sp.length) L1 = ['Results', () => { mode = 'day'; restore(); page(); }]; }
    else if (phase !== 'done') { L2 = [fellAt ? 'The toad flees' : n && mode !== 'solution' ? `${n} ${n > 1 ? 'sparks' : 'spark'} left` : mode === 'solution' && phase === 'show' ? 'Three sparks' : 'Burning', null, true]; }
    else if (mode === 'practice') { L1 = ['Results', () => { A.tap(); mode = 'day'; restore(); page(); }]; L2 = ['Go again', () => { A.tap(); again(); }]; }
    else if (closed()) L2 = ['Results', () => { A.tap(); page(); }];
    else if (won()) { L1 = ['Results', stopHere]; L2 = ['Go for 3 stars', onward]; }
    else if (spent()) L2 = ['Show the solution', () => { A.tap(); solve(); }];
    else L2 = ['Try again', () => { A.tap(); again(); }];
    if (L1) add('alt', L1[0], x, L.act, a, 52, L1[1], { look: 'dark', px: 19, off: L1[2] });
    add('main', L2[0], L1 ? x + a + 8 : x, L.act, L1 ? m : w, 52, L2[1], { look: 'main', off: L2[2], sparks: / left$/.test(L2[0]) || L2[0] === FA.SAY.go ? n : -1, pulse: phase === 'plan' && !n && !save.taught }); sync();
  }
  function tileLabel(i) {
    const at = `Row ${(i / 5 | 0) + 1}, column ${i % 5 + 1}. `; if (i === B.house) return at + (fellAt ? 'The mansion has burned down.' : `The mansion. ${freed()} homes free. It burns at ${R.FALL}.`);
    return at + `${FA.folk.NAMES[i]}. ${free(i) ? 'Free.' : P.plural(left[i], 'bill') + '.'}${aim === i ? ` Chosen. The ${FA.SAY.go} button lights it.` : ''}`;
  }
  // The second half of a quick double press never reaches whatever has just taken the button's place.
  let pressed = -1e9; const settled = () => { pressed = performance.now(); }, firm = q => { if (q.id === 'sound') return true; if (performance.now() - pressed < 350) return false; if (q.look !== 'none') settled(); return true; };
  function sync() {
    const seen = new Set();
    for (const b of btns) {
      seen.add(b.id); let e = nodes.get(b.id); if (!e) { e = document.createElement('button'); e.type = 'button'; e.onclick = () => { const q = btns.find(z => z.id === b.id); if (q && q.fn && !q.off && firm(q)) q.fn(); }; nodes.set(b.id, e); ui.append(e); }
      e.hidden = false; e.disabled = !!b.off; e.setAttribute('aria-label', b.label); Object.assign(e.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' });
    }
    nodes.forEach((e, id) => { if (!seen.has(id)) e.hidden = true; }); wakeUp();
  }

  /* ---------- drawing ---------- */
  function paintButton(b) {
    if (b.look === 'none') return; const down = nodes.get(b.id) && nodes.get(b.id).matches && nodes.get(b.id).matches(':active') ? 2 : 0;
    const [bg, edge, ink] = b.off ? ['#0e2720', '#0a1d18', '#8fb3a3'] : { main: ['#c9321c', '#7d1a0d', '#fff6e2'], dark: ['#0e2720', '#081814', '#f8f1df'], gold: ['#ffd257', '#b98a2f', '#241a05'], icon: ['#0e2720', '#081814', '#f8f1df'] }[b.look], r = 11;
    if (b.pulse && !still()) { const a = (now / 900) % 1; c.globalAlpha = 1 - a; round(c, b.x - a * 7, b.y - a * 7, b.w + a * 14, b.h + a * 14, r + 7 * a, null, 3, '#ffd257'); c.globalAlpha = 1; } else if (b.pulse) round(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, r + 3, null, 3, '#ffd257');
    round(c, b.x, b.y + 3, b.w, b.h - 3, r, edge); round(c, b.x, b.y + down, b.w, b.h - 4, r, bg); const y = b.y + down + (b.h - 4) / 2;
    if (b.icon) { c.save(); c.translate(b.x + b.w / 2 - 11, y - 11); c.scale(.92, .92); K.shape(c, 'M4 9v6h4l5 4V5L8 9H4z', ink, 1.4, ink); if (b.icon === 'on') K.line(c, 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', ink, 2); else K.line(c, 'M17 9l5 6M22 9l-5 6', '#ff8a35', 2.2); c.restore(); return; }
    if (b.sparks >= 0) { K.font(c, 21, 'head', 400); const X = Math.min(b.x + b.w / 2 - 88, b.x + b.w - 86 - c.measureText(b.label).width); for (let q = 0; q < 3; q++) { c.globalAlpha = q < b.sparks ? 1 : .22; if (q < b.sparks) K.spark(c, X + q * 24, y + 16, 21, .12, 0, { still: true, w: 4 }); else K.line(c, `M${X + q * 24} ${y + 16}V${y - 4}`, '#cfe3d6', 4); } c.globalAlpha = 1; return text(c, b.label, X + 78, y + 8, 21, b.off ? '#cfe3d6' : '#fff6e2', { align: 'left' }); }
    const px = b.px || 23; text(c, b.sign || b.label, b.x + b.w / 2, y + px * .37, px, ink, { max: b.w - 14, space: .3 });
  }
  function person(i, x, y, n) { // residents who hold a pose come from the picture store
    const k = KIND(i), z = L.u, f = still() ? 0 : n === 2 ? Math.floor(now / 55 + i) % 4 : n === 3 ? Math.floor(now / 110 + i) % 12 : n === 0 ? Math.floor(now / 59 + i * 5) % 16 : 0;
    c.save(); c.translate(x, y); c.scale(z, z); if (n === 0) { const [id, area, draw] = freePic(k, f); K.sprite(c, id, z, area, draw); return c.restore(); }
    K.sprite(c, `${k}${n}${f}`, z, [-50, -72, 100, 78], q => FA.folk.resident(q, k, n, { t: n === 2 ? f * 42 : f * 136, still: still() })); c.restore();
  }
  function bill(k, hot, ch, h, z) { if (h >= HB && !ch) K.sprite(c, 'bill' + k + (hot ? 'h' : ''), z, [-48, -26, 96, 32], q => T.slab(q, 0, 0, k, '', { hot })); else T.slab(c, 0, 0, k, '', { hot, ch, h }); }

  // A freed neighbor in their lit home, arms in the air.
  const joyPic = k => [k + 'joy', [-50, -98, 104, 104], q => FA.folk.resident(q, k, 1, { mood: 'cheer', still: true })];
  const home = i => homeAt[i] > 0 && now >= homeAt[i];
  function tile(i) {
    const [x, y] = foot(i), z = L.u, n = left[i], isFree = free(i), isHome = home(i), plan = mode !== 'clip' && (phase === 'plan' || phase === 'show' && !fellAt && mode === 'solution'), lit = (plan || phase === 'burn' && !free(i)) && sp.includes(i) && !free(i), age = isFree ? now - freeAt[i] : 0, glows = glowsNow(i) ? n : 0;
    if (lit) round(c, L.bx + i % 5 * L.tw + 1.5, L.by + (i / 5 | 0) * L.th + 1.5, L.tw - 3, L.th - 3, 6, null, 3, '#ff8a35');
    if (aim < 0 && i === hintAt()) { const a = still() ? .5 : (now / 1000) % 1; c.globalAlpha = still() ? 1 : 1 - a; round(c, L.bx + i % 5 * L.tw - a * 6, L.by + (i / 5 | 0) * L.th - a * 6, L.tw + a * 12, L.th + a * 12, 8 + a * 5, null, 4, '#ffd257'); c.globalAlpha = 1; }
    // The neighbor: under the pile, then in a lit home with both arms up, then cheering with a torch.
    // The bills burn above their heads, so the fire only ever touches paper.
    if (isHome) { const hop = still() ? 0 : Math.abs(Math.sin(clamp((now - homeAt[i]) / 520) * Math.PI * 1.5)) * (1 - clamp((now - homeAt[i]) / 620)) * 17 * z; person(i, x, y - hop, 0); }
    else if (isFree && !ablaze.some(b => b.i === i)) { const [id, area, draw] = joyPic(KIND(i)); c.save(); c.translate(x, y - (phase === 'burn' && !still() ? Math.abs(Math.sin(now / 170 + i)) * .07 * L.tw : 0)); c.scale(z, z); K.sprite(c, id, z, area, draw); c.restore(); }
    else if (!ablaze.some(b => b.i === i && b.low)) person(i, x, y, n || 1);
    // the pile, with anything burning on top of it
    c.save(); c.translate(x, y); c.scale(z, z); let base = bot[i];
    for (let k = 0; k < n; k++) { c.save(); c.translate(0, base); bill(k, lit || k >= n - glows ? 1 : 0, 0, HB, z); c.restore(); base -= HB; }
    if (lit || glows) { const q = n - glows; if (!still()) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,120,30,${.1 + .1 * Math.sin(now / 160)})`; c.fillRect(-43, bot[i] - n * HB, 86, (lit ? n : n - q) * HB); c.globalCompositeOperation = 'source-over'; } }
    c.restore();
    if (lit) { const q = still() ? 1 : out((now - (dropAt[i] || 0)) / 170); c.save(); c.translate(x, y); c.scale(z, z); const Y = -34 - (1 - q) * 40; K.glow(c, 31, Y - 42, 42 + (phase === 'burn' && !still() ? 34 + 8 * Math.sin(now / 24) : 0), .8, 'hot'); K.spark(c, 20, Y, 42, .26, now + i * 77, { still: still(), w: 5.4 }); c.restore(); }
  }
  // Where a burning bill sits: on top of what is left of its pile, lifting a little as it goes.
  const under = b => ablaze.filter(q => q.i === b.i && !!q.low === !!b.low && q.k < b.k).length;
  const billY = b => { const up = bot[b.i] - (left[b.i] + under(b)) * HB - HB / 2; if (!b.low) return up - 4 * Math.sin(clamp((now - b.at) / CHAR) * Math.PI); const q = clamp((now - b.born) / 130); return up + (-6 - (under(b) + .5) * HB * 1.2 - up) * q * q; };
  function charring(b) {
    const [x, y] = foot(b.i), z = L.u, e = now < b.at ? 0 : eaten(b); c.save(); c.translate(x, y + billY(b) * z); const big = b.low ? 1 + .2 * clamp((now - b.born) / 130) : 1.04; c.scale(z * big, z * big);
    if (!e) { c.translate(0, HB / 2); bill(b.k, 1, 0, HB, z); return c.restore(); }
    for (const s of [-1, 1]) { // the paper still left on each side of the hole
      const X = b.x0 + s * e; if (s * X > 46 || s * b.x0 > 42) continue; const rag = [-1.65, -1, -.55, -.1, .35, .75, 1, 1.65].map(v => v * HB / 2).map((q, k) => [X + s * (K.rnd(b.i * 9 + k + (s > 0 ? 40 : 0)) * 5 - 2) + Math.sin(now / 60 + k * 2) * .5, q]);
      c.save(); c.beginPath(); c.moveTo(s * 60, -15); for (const [u, v] of rag) c.lineTo(u, v); c.lineTo(s * 60, 15); c.closePath(); c.clip();
      c.save(); c.translate(0, HB / 2); bill(b.k, 0, 0, HB, z); c.restore(); const g = c.createLinearGradient(X - s * 3, 0, X + s * 24, 0); g.addColorStop(0, 'rgba(24,10,5,.96)'); g.addColorStop(.4, 'rgba(70,30,12,.8)'); g.addColorStop(1, 'rgba(120,60,20,0)'); c.fillStyle = g; c.fillRect(Math.min(X - s * 8, X + s * 24), -14, 32, 28); c.restore();
      for (const [w, k] of [[4.2, 'rgba(255,90,20,.8)'], [1.7, '#ffd98a']]) { c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); rag.slice(1, -1).forEach(([u, v], q) => q ? c.lineTo(u, v) : c.moveTo(u + s * 2, v - 4)); c.stroke(); }
    }
    c.restore();
  }
  // The number belongs to the pile. It goes under the fire, and turns orange when enough neighbors have burned.
  function numbers() {
    for (let i = 0; i < 25; i++) { const n = left[i]; if (i === B.house || !n) continue; const [x, y] = foot(i), z = L.u; c.save(); c.translate(x, y); c.scale(z, z); T.badge(c, n, 0, bot[i] - n * HB / 2, still() ? 0 : clamp(1 - (now - popAt[i]) / 320) * (now >= popAt[i] ? 1 : 0), now - popAt[i] < 320 && now >= popAt[i] ? 1 : 0, 14.5); c.restore(); }
  }
  const HOT = [[0, 'rgba(255,226,130,.95)'], [.3, 'rgba(255,140,40,.6)'], [1, 'rgba(200,30,0,0)']], RED = [[0, 'rgba(255,130,40,.75)'], [.5, 'rgba(220,50,10,.3)'], [1, 'rgba(120,0,0,0)']], GLOW = [[0, 'rgba(255,214,120,.5)'], [1, 'rgba(255,190,80,0)']];
  function blob(stops) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, k]) => g.addColorStop(o, k)); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return cv; }
  let hot = null, red = null, warmth = null;
  const light = i => !freeAt[i] || i === B.house ? 0 : still() ? 1 : clamp((now - freeAt[i] - 250) / 500); // the home lights up right behind the fire
  function glowing(i) { const l = light(i), S = L.tw; if (l <= .3) return; warmth = warmth || blob(GLOW); const [X, Y] = foot(i), b = Y - .2 * S * (1 - l) - .05 * S; c.globalAlpha = l * (1 - .8 * cool); c.drawImage(warmth, X - .62 * S, b - .85 * S, 1.24 * S, 1.1 * S); c.globalAlpha = 1; }
  function flames(back) { hot = hot || blob(HOT); red = red || blob(RED); c.globalCompositeOperation = 'lighter';
    for (const p of bits) if (!p.k && !!p.back === back) { const t = p.l / p.m, r = p.r * (1 - t * .65); c.globalAlpha = Math.min(1, (1 - t) * 1.3); c.drawImage(t < .4 ? hot : red, p.x - r, p.y - r * 1.35, r * 2, r * 2.7); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  function blaze() {
    const S = L.tw; hot = hot || blob(HOT); red = red || blob(RED);
    for (const p of bits) if (p.k === 2) { const a = 1 - p.l / p.m; c.fillStyle = `rgba(255,${120 + a * 110 | 0},${40 + a * 70 | 0},${a.toFixed(3)})`; c.fillRect(p.x, p.y, p.r, p.r); }
    for (const p of bits) if (p.k === 3 && p.l > 0) { const t = p.l / p.m, w = p.r * (1 - t * .55); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .55 + .45 * Math.cos(p.l / 90)); c.globalAlpha = Math.min(1, (1 - t) * 2.5); c.fillStyle = mix(['#f6efdc', '#f0c04a', '#ee9fae'][p.c], '#24110a', clamp(t * 1.5 - .15)); c.fillRect(-w, -w * .62, w * 2, w * 1.24); c.strokeStyle = t < .7 ? '#ffb347' : '#a8401a'; c.lineWidth = 1.8; c.strokeRect(-w, -w * .62, w * 2, w * 1.24); c.restore(); }
    c.globalCompositeOperation = 'lighter';
    if (!still()) for (const f of balls) for (let g = 4; g >= 0; g--) { const [a, b] = foot(f.a), [q, d] = foot(f.b), t = f.t / f.d - g * .075; if (t < 0) continue; const X = a + (q - a) * t, Y = b + (d - b) * t - .55 * S - Math.sin(t * 3.14) * .3 * S, R = (.25 - g * .032) * S; c.globalAlpha = 1 - g * .18; c.drawImage(g < 2 ? hot : red, X - R, Y - R, R * 2, R * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; flames(false); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  // The toad hops off the board the long way round, so the whole street sees it. What he shouts goes with him.
  function hopping() { const S = L.tw, t = hopper.t / ESCAPE, z = S * .82 / 110, X = hopper.x + hopper.d * t * ((hopper.d > 0 ? L.bx + L.bw - hopper.x : hopper.x - L.bx) + S), Y = hopper.y - (still() ? 0 : Math.abs(Math.sin(t * 13)) * .5 * S); c.save(); c.translate(X, Y); c.scale(z, z); FA.croak.flee(c, now, hopper.d, still()); c.restore(); if (t < .92) bubble(line, clamp(X, L.x + 18, L.x + L.cw - 18), hopper.y - S * 1.3, 17); }
  // Parts of the screen that change rarely are kept as pictures while the fire burns.
  let layers = {};
  function layer(id, x, y, w, h, key, paint, show) {
    x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w) + 1; h = Math.ceil(h) + 1; let l = layers[id];
    if (!l) { const q = document.createElement('canvas'); q.width = w * L.d; q.height = h * L.d; l = layers[id] = { cv: q, q: q.getContext('2d') }; }
    if (l.key !== key) { l.key = key; const was = c; c = l.q; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, w * L.d, h * L.d); c.setTransform(L.d, 0, 0, L.d, -x * L.d, -y * L.d); paint(); c = was; }
    if (!show) return c.drawImage(l.cv, x, y, w, h); for (const [X, Y, w2, h2] of show) if (w2 > 0 && h2 > 0) c.drawImage(l.cv, X * L.d, Y * L.d, w2 * L.d, h2 * L.d, X, Y, w2, h2);
  }
  function bubble(s, x, y, px, max, below, from = L.x + 4, to = L.x + L.cw - 4) { // from, to: how far it may reach left and right
    K.font(c, px, 'text', 700); const w = c.measureText(s).width + 20, h = px + 15, l = clamp(x - w / 2, from, to - w), t = below ? y + 9 : y - h - 9;
    c.beginPath(); c.roundRect(l, t, w, h, 8); c.fillStyle = '#f8f1df'; c.strokeStyle = INK; c.lineWidth = 2; c.fill(); c.stroke(); const e = below ? t : t + h, m = below ? -1 : 1; c.beginPath(); c.moveTo(x - 6, e - m * 1.4); c.lineTo(x, e + m * 9); c.lineTo(x + 6, e - m * 1.4); c.fill(); c.beginPath(); c.moveTo(x - 7, e); c.lineTo(x, e + m * 9); c.lineTo(x + 7, e); c.stroke();
    text(c, s, l + w / 2, t + h / 2 + px * .35, px, '#1d1a14', { face: 'text', wt: 700 });
  }
  // The board covers the middle of the screen, so only the strips around it need laying down.
  const bands = () => { const t = Math.floor(L.by + 16), b = Math.floor(L.by + L.bh - 16), l = Math.max(0, Math.floor(L.bx + 16)), q = Math.ceil(L.bx + L.bw - 16); return [[0, 0, W, t], [0, b, W, H - b], [0, t, l, b - t], [q, t, W - q, b - t]]; };
  function drawPlay() {
    const busyNow = phase === 'burn' || phase === 'show', sx = shake > .2 ? span(-shake, shake) : 0, sy = shake > .2 ? span(-shake, shake) * .6 : 0, step = Math.round(dawn * 14);
    if (busyNow) layer('back', 0, 0, W, H, `${step}|${mode}|${A.on}|${btns.map(b => b.label + !!b.off).join()}`, () => { const d = dawn; dawn = step / 14; backdrop(); header(); if (mode !== 'clip') btns.forEach(paintButton); dawn = d; }, bands()); else { backdrop(); header(); }
    c.save(); c.translate(sx, sy);
    const burnt = torn(), b = { look, name: TOWN.toad.name, line: fellAt ? '' : line, said: now - said, empty: !!fellAt, burn: burnt, dawn: finAt ? 0 : dawn, crowd, t: now, still: still(), wild: fellAt ? 1.8 : 1 };
    if (busyNow) { layer('toad', L.bx - 2, L.sy - 2, L.bw + 4, L.sh + 4, `${Math.floor(now / (burnt > 0 && burnt < 1 || now - said < 200 ? 33 : 80))}|${line}|${!!fellAt}`, () => T.balcony(c, L.bx, L.sy, L.bw, L.sh, { ...b, behind: true })); T.balconyFront(c, L.bx, L.sy, L.bw, L.sh, b); } else T.balcony(c, L.bx, L.sy, L.bw, L.sh, b);
    // street, on the evening behind it
    if (busyNow) box(c, L.bx, L.by - 6, L.bw, L.bh + 6, mix('#15332b', '#5d6d61', dawn));
    c.save(); c.beginPath(); c.roundRect(L.bx, L.by - 5, L.bw, L.bh + 5, 8); c.clip(); c.drawImage(L.night, L.bx, L.by - 6, L.bw, L.bh + 6);
    for (let i = 0; i < 25; i++) if (light(i) > 0) { c.globalAlpha = light(i) * (1 - .55 * cool); const X = i % 5 * L.tw, Y = (i / 5 | 0) * L.th, d = L.d; c.drawImage(L.lit, X * d, Y * d, L.tw * d, (L.th + 6) * d, L.bx + X, L.by - 6 + Y, L.tw, L.th + 6); } c.globalAlpha = 1;
    if (dawn > 0) { c.fillStyle = `rgba(255,196,120,${.16 * dawn})`; c.fillRect(L.bx, L.by - 6, L.bw, L.bh + 6); } c.restore();
    const hx = L.bx + B.house % 5 * L.tw, hy = L.by + (B.house / 5 | 0) * L.th, lampsOn = Math.min(4, freed() * 4 / R.FALL | 0), a = fellAt ? still() ? 1 : clamp((now - fellAt) / 1100) : 0;
    for (let i = 0; i < 25; i++) if (i !== B.house && glowsNow(i)) { const q = still() ? 1 : clamp((now - aimAt - ghost[i] * 95) / 160), X = i % 5 * L.tw, Y = (i / 5 | 0) * L.th, d = L.d; c.globalAlpha = .5 * q; c.drawImage(L.lit, X * d, Y * d, L.tw * d, (L.th + 6) * d, L.bx + X, L.by - 6 + Y, L.tw, L.th + 6); c.globalAlpha = q; round(c, L.bx + X + 1.5, L.by + Y + 1.5, L.tw - 3, L.th - 3, 6, null, i === aim ? 4 : 2, i === aim ? '#ffd257' : '#ff8a35'); c.globalAlpha = 1; }
    for (let i = 0; i < 25; i++) glowing(i);
    for (let i = 0; i < 25; i++) if (i !== B.house) { bot[i] += (BASE[left[i] || 1] - bot[i]) * (still() ? 1 : .3); tile(i); } else {
      c.save(); c.translate(hx, hy); c.scale(L.tw / 100, L.th / 100); T.plot(c, fellAt ? still() ? 1 : clamp((now - fellAt - 2600) / 900) : 0);
      if (busyNow && !a && !still()) { const f = Math.floor(now / 117) % 14; K.sprite(c, `mansion${TOWN.toad.crest}${lampsOn}${f}`, L.tw / 100, [-14, -42, 128, 146], q => T.mansion(q, lampsOn, f * 116.7, 0, { plain: true })); } else T.mansion(c, fellAt ? 0 : lampsOn, now, a, { still: still(), plain: true });
      if (!fellAt) T.badge(c, toGo(), 50, 62, still() ? 0 : clamp(1 - (now - tickAt) / 300), now - tickAt < 300 ? 1 : 0, 23); c.restore();
    }
    flames(true); ablaze.forEach(charring); numbers(); blast(); blaze(); if (hopper) hopping();
    if (finAt && now - finAt > 1500) { const a = clamp((now - finAt - 1500) / 900), g = c.createLinearGradient(0, L.by, 0, L.by + L.bh); g.addColorStop(0, `rgba(255,205,120,${(.3 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = g; c.beginPath(); c.roundRect(L.bx, L.by, L.bw, L.bh, 10); c.fill(); }
    if (mode !== 'clip') marks.forEach(m => { const [x, y] = foot(m.i), q = still() ? 1 : out((now - m.at) / 220), r = Math.max(12, 15 * L.u * 1.15) * (1.8 - .8 * q); oval(c, x + L.tw * .33, y - L.th * .1, r, r, '#ff8a35', 2.2); text(c, String(m.n), x + L.tw * .33, y - L.th * .1 + r * .52, r * 1.45, '#1d0d04'); });
    if (stampOn) stamp();
    if (aim < 0 && hintAt() >= 0) { const [x, y] = foot(hintAt()), q = still() ? 0 : Math.abs(Math.sin(now / 300)) * 4; below(hintAt()) ? bubble('Tap here.', x, y + q, 16, 0, true, ...beside(hintAt())) : bubble('Tap here.', x, y - L.th * .9 - q, 16, 0); }
    c.restore(); if (mode === 'clip') return; rollOn();
    if (busyNow) layer('meters', L.x, L.row - 4, L.cw, L.act - L.row, `${Math.round(roll)}|${status}|${day().tries.length}|${phase}|${!!fellAt}|${mode}`, meters); else { meters(); btns.forEach(paintButton); }
  }
  function stamp() {
    const t = clamp((now - stampOn.at) / 150), z = still() ? 1 : 2.3 - 1.3 * t, w = L.bw; c.save(); c.translate(L.bx + w / 2, L.by + L.bh * .5); c.rotate(-.12); c.scale(z, z); c.globalAlpha = t;
    round(c, -w * .43, -w * .115, w * .86, w * .23, 9, '#f8f1df', 2); round(c, -w * .413, -w * .098, w * .826, w * .196, 6, null, 4.5, '#c9321c'); text(c, stampOn.s, 0, w * .055, w * .15, '#c9321c', { max: w * .76 }); c.restore();
  }
  function backdrop() {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix('#122e27', '#2f7f86', dawn)); g.addColorStop(1, mix('#17382f', '#8a5a3c', dawn)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (W > L.cw + 60) { T.skyline(c, 0, H, W, H * .3, mix('#122e27', '#a5684a', dawn), mix('#2b5a49', '#ffd98a', dawn), 4); T.skyline(c, 0, H, W, H * .17, mix('#0e2720', '#7d4a35', dawn), mix('#33644f', '#ffd257', dawn), 31);
      if (mode !== 'clip') round(c, L.x - 14, -20, L.cw + 28, H + 40, 0, g, 3, mix('#0e2720', '#5c3626', dawn)); }
  }
  function header() {
    if (mode === 'clip') return; const y = L.head + 31, x = L.x + 10, [f, g] = FA.SITE.name; // the name, on two lines
    K.font(c, 19); const a = 0, b = Math.max(c.measureText(f).width, c.measureText(g).width); text(c, f, x, y - 12, 19, '#ff8a35', { align: 'left' }); text(c, g, x, y + 7, 19, '#f8f1df', { align: 'left' });
    if (scene === 'lost') return; const o = { align: 'left', face: 'text', wt: 700, max: L.cw - 24 - a - b - (scene === 'play' ? 108 : 60) }, X = x + a + b + 11;
    text(c, TOWN.town, X, y - 11, 15.5, mix('#ffd257', '#fff0c8', dawn), o); text(c, TOWN.issue, X, y + 5, 13.5, mix('#cfe3d6', '#f8f1df', dawn), { ...o, wt: 600 });
  }
  let roll = 0; const rollOn = () => { roll += (pct - roll) * (still() ? 1 : .2); if (Math.abs(pct - roll) < .6) roll = pct; };
  function meters() {
    const x = L.x + 10, y = L.row, tries = day().tries, h = H < 600 ? 38 : 44, w = L.cw - 20; 
    // One box per try, filling up live: stars on top, homes freed below.
    const live = phase === 'burn' || phase === 'plan' && sp.length > 0 || phase === 'show' && !tries.length;
    if (mode !== 'day') { round(c, x, y, w, h, 8, 'rgba(8,24,20,.55)'); text(c, `${mode === 'practice' ? 'Practice' : 'The solution'} · ${Math.round(roll)}% freed`, x + w / 2, y + h / 2 + 6.5, 18, '#ffd257', { max: w - 20 }); }
    else for (let k = 0; k < 3; k++) {
      const sw = (w - 12) / 3, X = x + k * (sw + 6), t = tries[k], on = k === tries.length && !closed(), p = t ? t.pct : on && live ? Math.round(roll) : 0, s = t ? R.stars(t) : 0;
      c.save(); c.beginPath(); c.roundRect(X, y, sw, h, 7); c.clip(); box(c, X, y, sw, h, '#0e2720'); box(c, X, y, sw * p / 100, h, s || on && fellAt ? '#a3301a' : '#7a3a1a'); c.restore(); round(c, X, y, sw, h, 7, null, on ? 2.2 : 1.6, on ? '#ffd257' : t ? '#ff8a35' : '#3a6657');
      for (let q = 0; q < 3; q++) K.star(c, X + sw / 2 + (q - 1) * 19, y + h * .31, 8, q < s ? '#ffd257' : 'rgba(6,20,16,.55)', 1.3, q < s ? '#5a3208' : '#7fa897');
      t || on && live ? text(c, `${p}% freed`, X + sw / 2, y + h - 6, 16, '#fff6e2', { max: sw - 12 }) : text(c, `Try ${k + 1}`, X + sw / 2, y + h - 7, 14, on ? '#f8f1df' : '#9dc0b0', { face: 'text', wt: 600 });
    }
    K.font(c, 16.5, 'text', 600); const ls = K.wrap(c, status, w), top = L.stat + (L.act - L.stat) / 2 + 5 - (ls.length - 1) * (H < 600 ? 14 : 10); ls.forEach((s, k) => text(c, s, L.x + L.cw / 2, top + k * 20, 16.5, '#f8f1df', { face: 'text', wt: 600, max: w }));
  }
  function until() { const n = clock(), [y, o, d] = today().split('-').map(Number), m = new Date(y, o - 1, d + 1) - n, z = v => String(Math.floor(v)).padStart(2, '0'); return `${z(m / 36e5)}:${z(m / 6e4 % 60)}:${z(m / 1e3 % 60)}`; }
  // How it went: the stamp's words, the stars, the homes, and the neighbors who are free.
  function results(s) {
    const [x, y0, w, h] = L.res, y = y0 + (1 - s) * 40, b = shown(), n = R.stars(b), all = n === 3, u = Math.min(h / 340, 1.35, w / 330), mid = x + w / 2, k = day().tries.indexOf(b); c.globalAlpha = s;
    c.save(); round(c, x, y, w, h, 14, '#0e2720', 1.8, '#3a6657'); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip();
    const crowdH = Math.min(h * .42, 170 * u), top = y + Math.max(8, (h - crowdH - 186 * u) / 2);
    K.glow(c, mid, y + h - crowdH * .4, w * .75, n ? .9 : .35, 'warm');
    text(c, n ? all ? 'SYSTEM BURNED' : 'SENT PACKING!' : 'THE SYSTEM CHEATED', mid, top + 46 * u, 44 * u, n ? '#ffd257' : '#f8f1df', { max: w - 28 });
    for (let q = 0; q < 3; q++) K.star(c, mid + (q - 1) * 62 * u, top + 88 * u, 25 * u, q < n ? '#ffd257' : '#17382f', 2.4, q < n ? '#5a3208' : '#7fa897');
    text(c, `${b.pct}% of homes freed`, mid, top + 152 * u, 30 * u, '#f8f1df', { max: w - 28 });
    text(c, n ? `on your ${['first', 'second', 'third'][k]} try${canGo() ? ` · ${left3() === 1 ? '1 try' : left3() + ' tries'} left` : ''}` : 'Best of 3 tries', mid, top + 176 * u, 17 * u, '#cfe3d6', { face: 'text', wt: 600 });
    const kinds = FA.folk.KINDS, m = 7, z = crowdH / 100, gap = w / (m - .6), t = still() ? 0 : now;
    for (const back of [1, 0]) for (let q = 0; q < m; q++) if (q % 2 === back) { c.save(); c.translate(mid + (q - (m - 1) / 2) * gap, y + h + (back ? -12 : 2) * z); const v = z * (back ? .92 : 1.08); c.scale(v, v); FA.folk.resident(c, kinds[(q * 5 + 2) % 6], 0, n ? { t: t + q * 210, seed: q, still: still(), mood: 'cheer' } : { pose: 'match', t: t + q * 170, still: still(), mood: 'fed' }); c.restore(); }
    c.restore();
  }
  function drawPage() {
    const s = still() ? 1 : out(slide); if (s < 1) { drawPlay(); c.globalAlpha = s; } backdrop(); c.globalAlpha = 1; header();
    results(s);
    c.globalAlpha = s; const n = Math.max(1, played().length), got = played().reduce((a, d) => a + starsOf(d), 0), o = { face: 'text', wt: 700, max: L.cw - 20 };
    // the invitation back: tomorrow's mansion, still standing
    const X = L.x + 8, Y = L.tom, w2 = L.cw - 16, tx = X + 68, room = { ...o, align: 'left', max: w2 - 78 }; round(c, X, Y, w2, 66, 11, '#0e2720', 1.8, '#ffd257'); round(c, X + 7, Y + 6, 54, 54, 7, '#3f7d6c'); c.save(); c.translate(X + 9, Y + 9); c.scale(.5, .5); T.mansion(c, 0, now, 0, { still: still(), crest: TOWN.next.crest }); c.restore();
    text(c, waiting ? 'Lead the revolution today' : 'Lead the revolution tomorrow', tx, Y + 23, 19, '#ffd257', { align: 'left', max: w2 - 78 }); text(c, `New ${TOWN.next.town === TOWN.town ? 'map' : 'town'}: ${TOWN.next.town} · ${TOWN.next.issue}`, tx, Y + 41, 15.5, '#fff0c8', room); text(c, `${waiting ? 'Open now' : `Opens in ${until()}`} · Day ${n}${got ? ` · ${P.plural(got, 'star')}` : ''}`, tx, Y + 58, 14, '#cfe3d6', { ...room, wt: 600 }); btns.forEach(paintButton); c.globalAlpha = 1;
  }
  function draw() {
    c.setTransform(L.d, 0, 0, L.d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); const o = { still: still() };
    if (scene === 'opening') { V.opening(c, W, H, sceneT, o); K.line(c, `M${W - 40} 22l9 8l-9 8M${W - 28} 22l9 8l-9 8`, 'rgba(248,241,223,.75)', 3); }
    else if (scene === 'title') { V.front(c, W, H, now, sceneT, { ...o, foot: 96 }); btns.forEach(paintButton); }
    else if (scene === 'lost') { backdrop(); header(); text(c, 'Today’s town didn’t load.', W / 2, H * .46, 28, '#f8f1df', { max: L.cw - 30 }); text(c, 'Check your connection and try again.', W / 2, H * .46 + 30, 16.5, '#cfe3d6', { face: 'text' }); btns.forEach(paintButton); }
    else if (scene === 'page') drawPage(); else drawPlay();
    if (toast && now - toast.at < 2200) { const w = 220; c.globalAlpha = clamp((2200 - now + toast.at) / 300); round(c, W / 2 - w / 2, H * .44, w, 44, 10, '#f8f1df', 2); text(c, toast.s, W / 2, H * .44 + 28, 16, INK, { face: 'text', wt: 700, max: w - 16 }); c.globalAlpha = 1; }
  }

  /* ---------- the clock ---------- */
  let raf = 0, last = 0, drawn = 0, cue = -1, minute = 0;
  function advance(dt) {
    now += dt; sceneT += dt; const end = now; // jobs run in order, each at its own time
    for (let g = 0; g < 60; g++) { let j = null; for (const q of jobs) if (q.at <= end && (!j || q.at < j.at)) j = q; if (!j) break; jobs.splice(jobs.indexOf(j), 1); now = Math.max(j.at, 0); j.fn(); } now = end;
    dawn += clamp(dawnTo - dawn, -dt / 400, dt / 1150); shake = shake < .2 ? 0 : shake * Math.pow(.86, dt / (1000 / 60)); if (scene === 'page') slide = clamp(slide + dt / 420);
    if ((minute += dt) > 400) { minute = 0; midnight(); }
    smolder(dt);
    if (scene === 'opening') { const e = [...V.DROPS.map(d => d + 230), V.CUT1 + 300, V.STRIKE], k = e.filter(q => sceneT >= q).length - 1; if (k > cue) { cue = k; k < 3 ? A.thud(k) : k === 3 ? A.snore() : (A.strike(), A.ready && (struck = now)); } if (sceneT > V.LENGTH) go('title'); } else cue = -1;
  }
  // Pictures the burn will need are drawn ahead, a few at a time, while the player is still placing sparks.
  let ahead = [];
  const freePic = (k, f) => [`${k}free${still() ? 's' : f}`, [-50, -98, 104, 104], q => FA.folk.resident(q, k, 0, { t: f * 58.9, still: still() })];
  function prepare() {
    const z = L.u; ahead = []; for (let f = 0; f < K.FRAMES; f++) ahead.push(() => { K.fireFrame('wide', f); K.fireFrame('one', f); });
    for (const k of FA.folk.KINDS) { ahead.push(() => { const [id, area, draw] = joyPic(k); K.sprite(null, id, z, area, draw); }); for (let f = 0; f < (still() ? 1 : 16); f++) ahead.push(() => { const [id, area, draw] = freePic(k, f); K.sprite(null, id, z, area, draw); }); }
  }
  function frame(t) {
    const dt = clamp(t - last, 0, 120); last = t; // raf stays set until the end, so nothing in here can start a second loop
    const lively = scene === 'opening' || aim >= 0 && now - aimAt < 1600 || phase === 'burn' || phase === 'show' || jobs.length || bits.length || hopper || shake || dawn !== dawnTo || scene === 'page' && slide < 1 || roll !== pct || busy > 0; busy--;
    if (ahead.length && scene === 'play' && phase === 'plan') for (let k = 0; k < 2 && ahead.length; k++) ahead.shift()();
    advance(dt * (phase === 'burn' || phase === 'show' ? fast : 1)); drawn += dt; if (lively || drawn > (still() ? 480 : 62)) { drawn = 0; draw(); } raf = requestAnimationFrame(frame);
  }
  function wakeUp() { busy = Math.max(busy, 12); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- a clean, full-screen burn for recording. Open the page with #clip. ---------- */
  let clipWith = null;
  function clipPlay(n) { A.wake(); clipWith = n === undefined ? clipWith : n; const t = day().tries[clipWith], s = t && t.sparks || (best() && best().fell && best().sparks) || B.solution; clear(); dawn = 0; mode = 'clip'; sp = [...s]; later(700, ignite); refresh(); }
  const route = () => { const clip = location.hash === '#clip'; if (clip && mode !== 'clip') { mode = 'clip'; scene = 'play'; clear(); measure(); say(''); } else if (!clip && mode === 'clip') { mode = 'day'; dawn = 0; measure(); begin(); } };

  A.on = !save.mute; $('shut').onclick = () => { $('sheet').hidden = true; }; $('sheet').onclick = e => { if (e.target === $('sheet')) $('sheet').hidden = true; };
  window.addEventListener('hashchange', () => { if (B) route(); }); window.addEventListener('resize', () => { if (B) measure(); }); // nothing to lay out until the town has loaded
  window.addEventListener('keydown', e => { if (e.key === 'Escape') $('sheet').hidden = true; if (mode === 'clip' && /^[0-3]$/.test(e.key)) clipPlay(+e.key - 1); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); if (!document.hidden) midnight(true); });
  FA.game = { get s() { return { scene, phase, mode, status, line, pct, sp, btns, now, hopper: hopper && { ...hopper }, alight: !!alight(), L, W, H, save, fellAt, finAt, stamp: stampOn && stampOn.s, town: TOWN, date: DATE, waiting, toast, day: TOWN && day(), best: TOWN && shown() }; }, draw, forecast, glowsNow, freeAt: () => [...freeAt], homeAt: () => [...homeAt], restart() { read(); A.on = !save.mute; sp = []; lesson = 0; dawn = 0; return start(); } };
  function boot() { clear(); mode = location.hash === '#clip' ? 'clip' : 'day'; scene = 'play'; measure(); if (mode === 'clip') return refresh(); if (save.opened && save.learned && (closed() || day().stop)) { restore(); page(); } else begin(); } // a new player gets the rules card first, then the board: no film, no title screen
  async function start() { try { await deal(); } catch (e) { B = B || { need: Array(25).fill(1), house: 12, homes: 24, solution: [] }; scene = 'lost'; measure(); return; } boot(); }
  const faces = document.fonts && document.fonts.load ? Promise.all(['400 20px Anton', '500 16px Barlow', '600 16px Barlow', '700 16px Barlow'].map(f => document.fonts.load(f, 'Aa'))) : Promise.resolve();
  Promise.race([faces, new Promise(r => setTimeout(r, 1500))]).then(start, start);
})(window.FA);
