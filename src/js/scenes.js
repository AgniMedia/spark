// The opening and the title. Each draws the whole screen, W by H.
(function (FA) {
  const K = FA.kit, { INK, box, oval, round, text, mix, clamp, ease, out, rnd, glow, flames, line } = K, T = FA.town, KINDS = FA.folk.KINDS, BILLS = FA.SITE.film;
  const LENGTH = 8600, DROPS = [1050, 1750, 2450], CUT1 = 3500, CUT2 = 5200, STRIKE = 6300;

  // The name, with its foot at y: on one line where there is room, and on two on a phone.
  function title(c, x, y, px, stack) {
    const [A, B] = FA.SITE.name; K.font(c, px); const a = c.measureText(A + ' ').width, b = c.measureText(B).width, l = x - (a + b) / 2;
    const put = (s, q, v, p, col, align) => { text(c, s, q, v + p * .06, p, INK, { align }); text(c, s, q, v, p, col, { align }); };
    if (stack) { put(A, x, y - px * 1.04, px * 1.12, '#ff8a35', 'center'); put(B, x, y, px, '#f8f1df', 'center'); }
    else { put(A, l, y, px, '#ff8a35', 'left'); put(B, l + a, y, px, '#f8f1df', 'left'); }
  }
  // A lion, standing proud on the step until the bills land. Each one sinks it a little further.
  function step(c, W, H, t, o) {
    const u = Math.min(W * 1.02, H * .62) / 100, gx = W / 2, gy = H * .76;
    T.sky(c, 0, 0, W, H, 0); oval(c, W * .8, H * .13, Math.min(W, H) * .05, Math.min(W, H) * .05, '#f8f1df', 0); T.skyline(c, 0, gy - 80 * u, W, 15 * u, '#143229', '#3f5f45', 21);
    c.save(); c.translate(gx - 50 * u, gy - 88 * u); c.scale(u, u); const far = Math.ceil(gx / u / 100) + 1; c.save(); c.translate(-far * 100, 0); for (let k = 0; k <= far * 2; k++) { T.house(c, k + 7, false); c.translate(100, 0); } c.restore();
    box(c, 40, 48, 20, 8, '#ffd257'); glow(c, 50, 52, 34, .7); c.restore();
    box(c, 0, gy + 12 * u, W, H, '#17382f');
    const n = DROPS.filter(d => t >= d + 230).length; c.save(); c.translate(gx, gy + 3 * u); c.scale(u, u);
    const hit = n ? clamp((t - DROPS[n - 1] - 230) / 220) : 1, sq = o.still ? 0 : Math.sin(hit * Math.PI) * .1; c.scale(1 + sq, 1 - sq);
    if (!n) FA.folk.resident(c, 'lion', 0, { pose: 'proud', mood: t > DROPS[0] - 120 ? 'worried' : 'fed', spark: false, t }); else FA.folk.resident(c, 'lion', n, { t, still: o.still });
    const base = [0, -56, -39, -22][n];
    BILLS.forEach((b, k) => { if (k < n) T.slab(c, 0, base - k * 17, k, b); else if (t > DROPS[k] && !o.still) T.slab(c, 0, -k * 17 - 58 - (1 - ((t - DROPS[k]) / 230) ** 2) * 130, k, b); });
    c.restore();
  }
  function idle(c, W, H, t, o) { // everyone else is flat, and he is yawning about it
    const dark = c.createLinearGradient(0, 0, 0, H); dark.addColorStop(0, '#0b1d26'); dark.addColorStop(1, '#1d4f45'); c.fillStyle = dark; c.fillRect(0, 0, W, H);
    const bw = Math.min(W - 24, H * .7), bh = Math.min(H * .42, bw * .72), x = (W - bw) / 2, y = H * .09, u = bh / 118;
    T.balcony(c, x, y, bw, bh, { look: 'yawn', t, still: o.still, crowd: [], name: FA.toad.name });
    const n = W > H ? 7 : 3, s = Math.min(W / n, H * .22) / 100, top = y + bh + H * .03, rows = Math.ceil((H - top) / (102 * s));
    for (let r = 0; r < rows; r++) for (let k = 0; k < n + 2; k++) { c.save(); c.translate(W / 2 + (k - (n + 1) / 2) * 100 * s - 50 * s + (r % 2) * 50 * s, top + r * 102 * s); c.scale(s, s); T.house(c, k + r * 5 + 2, false); c.translate(50, 93); FA.folk.resident(c, KINDS[(k + r * 3 + 1) % 6], 3, { t, still: o.still }); BILLS.forEach((b, q) => T.slab(c, 0, -22 - q * 17, q, b)); c.restore(); }
    if (!o.still) { const a = (t / 1500) % 1; text(c, 'z', x + bw * .62 + a * 14, y + bh * .4 - a * 26, 30 - a * 6, `rgba(248,241,223,${Math.sin(a * Math.PI)})`); }
  }
  // Dark, one match, then faces. This picture stays on as the title screen.
  const mix2 = (a, b, q) => a + (b - a) * q;
  function wake(c, W, H, t, o) {
    box(c, 0, 0, W, H, '#07140f'); const s = o.still ? 1e4 : t - STRIKE, lit = ease(s / 900), u = Math.min(W * .62, H * .4) / 100, gx = W / 2, gy = H * .735;
    if (s > 0) { glow(c, gx, gy - 45 * u, Math.max(W, H * .8) * .75 * lit, .8, 'warm'); glow(c, gx, gy - 45 * u, H * .42 * lit, .55, 'hot'); }
    c.globalAlpha = lit * .5; T.skyline(c, 0, gy - 26 * u, W, H * .1, '#3a2413', '#ffb14a', 5); c.globalAlpha = 1;
    const wide = W > H * .8, crew = [], n = wide ? 9 : 5; for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) { const q = k - (n - 1) / 2; if (!q) continue; crew.push({ x: gx + (q + (r ? .5 : 0) * Math.sign(q)) * (wide ? W / (n + 1) : 42 * u), y: gy - (r ? 18 : 5) * u + Math.abs(q) * 2.4 * u, k: KINDS[1 + (k * 3 + r * 2 + 1) % 5], z: (r ? .74 : .9) * u, d: Math.abs(q) + r, r }); }
    crew.sort((a, b) => b.r - a.r).forEach((p, k) => { const a = ease((s - 500 - p.d * 260) / 420), own = s - 1300 - p.d * 230 - k * 40; if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(p.x, p.y); if (own > 0) glow(c, 14 * p.z, -48 * p.z, 34 * p.z, .6, 'hot'); c.scale(p.z, p.z); FA.folk.resident(c, p.k, 0, own > 0 ? { pose: 'match', t: t + k * 170, still: o.still, mood: own > 350 ? 'cheer' : 'worried' } : { pose: 'calm', mood: 'tired', spark: false }); c.restore(); });
    c.save(); c.translate(gx, gy + 6 * u); c.globalAlpha = s > 0 ? 1 : .22 + .5 * ease(clamp((s + 800) / 700)); c.scale(u * 1.12, u * 1.12); FA.folk.resident(c, 'lion', 0, { pose: 'match', mood: s > 700 ? 'cheer' : 'fed', t, still: o.still, spark: s > 0 }); c.restore();
    const g = c.createLinearGradient(0, H * .66, 0, H); g.addColorStop(0, 'rgba(7,20,15,0)'); g.addColorStop(.45, 'rgba(7,20,15,.92)'); g.addColorStop(1, '#07140f'); c.fillStyle = g; c.fillRect(0, H * .66, W, H * .34);
  }
  function opening(c, W, H, t, o = {}) {
    if (t < CUT1) step(c, W, H, t, o); else if (t < CUT2) idle(c, W, H, t, o); else { wake(c, W, H, t, o); give(c, W, H, t, o); }
    const cut = Math.min(...[0, CUT1, CUT2].map(q => t < q ? 1 : clamp((t - q) / 260))), end = Math.max(...[CUT1, CUT2].map(q => t < q ? clamp((t - q + 260) / 260) : 0)); const a = Math.max(1 - cut, end); if (a > 0) { c.fillStyle = `rgba(7,20,15,${a})`; c.fillRect(0, 0, W, H); }
  }
  // The size of the name, and how far down its foot sits.
  const place = (W, H) => { const two = W < H, px = two ? Math.min(W * .225, H * .125) : Math.min(W * .14, H * .15, 150); return [px, two ? H * .07 + px * 2 : H * .1 + px * 1.02]; };
  // The player's own paw. It reaches in, hands over the spark and pulls back.
  function give(c, W, H, t, o) {
    const s = t - STRIKE; if (o.still || s < -950 || s > 700) return;
    const u = Math.min(W * .62, H * .4) / 100, z = u * 1.12, q = s < 0 ? ease(clamp((s + 950) / 800)) : 1 - ease(clamp((s - 60) / 560)), held = s < 0;
    const tx = W / 2 + 13 * z, ty = H * .735 + 6 * u - 37 * z, k = mix2(2.1, 1.35, q), x = mix2(W / 2 + 62 * z, tx, q), y = mix2(H + 30 * z, ty, q), an = mix2(-.75, -.42, q), m = z * k;
    if (!held) glow(c, tx, ty - 17 * z, 62 * z, .95 * (1 - s / 700), 'hot'); // no dark gap before the town lights up
    c.save(); c.translate(x, y);
    if (held) { glow(c, -Math.sin(.12) * -13 * z, -13 * m, 62 * z, .95, 'hot'); K.spark(c, 0, 3 * m, 15 * m * .86, .12, t, { w: 2 * m }); }
    c.rotate(an); c.scale(m, m); c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = 1.1;
    const p = (fill, f) => { c.fillStyle = fill; c.beginPath(); f(); c.fill(); c.stroke(); };
    p('#c9321c', () => { c.moveTo(-4.6, 9); c.lineTo(4.6, 9); c.lineTo(8, 130); c.lineTo(-8, 130); c.closePath(); });
    p('#f8f1df', () => c.roundRect(-5.8, 6.6, 11.6, 4, 1.4));
    if (!held) { for (const [v, h, g] of [[-4.4, 6, -.22], [-1.5, 7.4, -.06], [1.5, 7.2, .08], [4.4, 5.8, .24]]) { c.save(); c.translate(v, 0); c.rotate(g); p('#d8c493', () => c.roundRect(-1.6, -h, 3.2, h + 4, 1.6)); c.restore(); } c.save(); c.translate(-5, 4.4); c.rotate(-.9); p('#d8c493', () => c.roundRect(-1.6, -5.4, 3.2, 7, 1.6)); c.restore(); }
    p('#d8c493', () => c.roundRect(-6, -2, 12, 9, 3.4));
    if (!held) { c.restore(); return; }
    for (const v of [-2.8, 0, 2.8]) { c.beginPath(); c.moveTo(v, -1.6); c.lineTo(v, 1.4); c.stroke(); }
    p('#d8c493', () => c.roundRect(-7, 1.3, 8.2, 3.4, 1.7)); c.restore();
  }
  function front(c, W, H, t, since, o = {}) {
    wake(c, W, H, LENGTH + 4000 + t, { ...o, quiet: true }); const a = o.still ? 1 : ease(since / 450), [px, y] = place(W, H);
    c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * -14); title(c, W / 2, y, px, W < H);
    text(c, FA.SITE.tagline, W / 2, y + px * .46, Math.min(24, W * .062), '#ffd257', { face: 'text', wt: 700 }); text(c, FA.SITE.motto, W / 2, H - o.foot, Math.min(19, W * .05), '#f8f1df', { face: 'text', wt: 600 }); c.restore();
  }

  FA.scenes = { opening, front, title, LENGTH, DROPS, CUT1, CUT2, STRIKE };
})(window.FA);
