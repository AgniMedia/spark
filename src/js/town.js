// Streets, bills, the mansion, and the balcony that watches them. Tiles are drawn in a 100 by 100 space.
(function (FA) {
  const K = FA.kit, { INK, shape, line, oval, box, round, poly, mix, clamp, ease, rnd, text, flames, glow } = K;
  const ROOF = ['#d8593f', '#e2a233', '#4e9db3', '#cf6f8e'], WALL = ['#e9b88c', '#f1d6a6', '#d8906a', '#ecc6a0'], DOOR = ['#2f6b66', '#7b2438', '#2f4668', '#5b7a3a'];
  const NIGHT = { wall: ['#2d5a4c', '#29533f', '#315d55', '#2b5548'], roof: ['#1b3a32', '#1f4036', '#193630', '#1e3f3a'], win: '#10261f', trim: '#3b6a5a', door: '#17342b', pave: '#3a6657', kerb: '#24493d' };

  // One terraced house, 100 wide, wall to wall with the next. on: night or lit.
  function house(c, i, on) {
    const q = (i * 7 + (i / 5 | 0) * 2) % 4, wall = on ? WALL[q] : NIGHT.wall[q], roof = on ? ROOF[(q + (i / 5 | 0)) % 4] : NIGHT.roof[q], win = on ? '#ffd257' : NIGHT.win, trim = on ? '#fff0cf' : NIGHT.trim, edge = on ? '#5a3323' : '#142d26';
    box(c, 0, 24, 100, 66, wall);
    // bricks: a few, not a grid
    c.fillStyle = on ? 'rgba(120,50,20,.2)' : 'rgba(8,28,22,.28)';
    for (let k = 0; k < 9; k++) { const x = rnd(i * 13 + k) * 90, y = 28 + Math.floor(rnd(i * 5 + k * 3) * 12) * 5; c.fillRect(x, y, 8, 2.6); }
    // chimney and roof
    const cx = q % 2 ? 74 : 15; box(c, cx, -3, 13, 20, on ? '#a4553a' : '#234a3e'); box(c, cx - 2, -4, 17, 4, edge);
    if (q === 1) { poly(c, [[0, 24], [0, 14], [22, 14], [50, -3], [78, 14], [100, 14], [100, 24]], roof); box(c, 45, 8, 10, 9, win); }
    else if (q === 3) { box(c, 0, 8, 100, 16, roof); for (let k = 0; k < 5; k++) box(c, k * 20 + 2, 4, 12, 6, roof); }
    else poly(c, [[0, 24], [0, 7], [100, 7], [100, 24]], roof);
    c.fillStyle = on ? 'rgba(60,15,10,.2)' : 'rgba(5,20,16,.3)'; for (let k = 0; k < 10; k++) c.fillRect(k * 10 + (q % 2) * 4, 13, 1.4, 9);
    box(c, 0, 22.6, 100, 3, edge); box(c, -.8, 5, 1.6, 85, edge);
    // windows, either side, where the pile leaves room to see them
    for (const x of [5, 79]) { box(c, x - 1.6, 32, 19.2, 25, trim); box(c, x, 33.6, 16, 21.8, win); box(c, x + 7.3, 33.6, 1.4, 21.8, trim); box(c, x, 43, 16, 1.4, trim); box(c, x - 3, 57, 22, 2.6, trim); if (on) box(c, x, 33.6, 16, 5, '#fff0b8'); }
    if (on && q === 2) for (const x of [5, 79]) { box(c, x - 1, 52, 18, 5, '#5b7a3a'); for (let k = 0; k < 4; k++) oval(c, x + 2 + k * 4, 51, 1.9, 1.9, '#d8593f', 0); }
    // door and step
    box(c, 34, 42, 32, 48, trim); box(c, 37, 45, 26, 45, on ? DOOR[q] : NIGHT.door); box(c, 40, 48, 20, 8, win); oval(c, 59, 70, 1.5, 1.5, on ? '#ffd257' : NIGHT.trim, 0);
    box(c, 0, 88, 100, 12, on ? '#c79a6b' : NIGHT.pave); box(c, 0, 96.5, 100, 3.5, on ? '#8a6243' : NIGHT.kerb); box(c, 26, 85.5, 48, 5.5, on ? '#e8cfa2' : '#4a7766'); box(c, 26, 90, 48, 1.6, edge);
    for (let k = 1; k < 4; k++) box(c, k * 25, 91, 1, 5.5, on ? '#a87c52' : '#2e5648');
  }

  /* ---- bills ---- */
  const PAPER = [['#f5f0e2', '#cfc6ac', '#3a3223'], ['#f7d154', '#cf9f25', '#3f2d08'], ['#f29aa8', '#c9667a', '#4a1420']], W = 86, H = 17;
  // One slab, by the middle of its bottom edge. ch: 0 paper, 1 charred. hot: about to burn.
  function slab(c, x, y, k, label, o = {}) {
    const { ch = 0, hot = 0, h = H, w = W } = o, [face, side, ink] = PAPER[k], L = x - w / 2, T = y - h;
    if (h < 1.2) return;
    c.fillStyle = mix(side, '#241611', ch); c.strokeStyle = INK; c.lineWidth = 1.5; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(L, T); c.lineTo(L + 5, T - 5); c.lineTo(L + w - 3, T - 5); c.lineTo(L + w, T); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = mix(face, '#33201a', ch); c.beginPath(); c.rect(L, T, w, h); c.fill(); c.stroke();
    if (h > 12) {
      c.strokeStyle = ch > .5 ? 'rgba(255,120,40,.4)' : 'rgba(60,40,10,.22)'; c.lineWidth = .8;
      if (!label) for (const e of [.36, .68]) { c.beginPath(); c.moveTo(L + 7, T + h * e); c.lineTo(L + w - 7, T + h * e); c.stroke(); } // plain paper on the board: the number says it all
      else for (const e of [.3, .55, .8]) { c.beginPath(); c.moveTo(L + 1, T + h * e); c.lineTo(L + 9, T + h * e); c.moveTo(L + w - 9, T + h * e); c.lineTo(L + w - 1, T + h * e); c.stroke(); }
      if (label) text(c, label, x, T + h / 2 + 5.9, 15.2, mix(ink, '#120b08', ch), { max: w - 22, space: .5 });
    }
    if (hot) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,110,20,${.2 * hot})`; c.fillRect(L, T, w, h); c.restore(); c.strokeStyle = '#ff8a35'; c.lineWidth = 2.6; c.strokeRect(L - .4, T - .4, w + .8, h + .8); }
  }
  function badge(c, n, x, y, pop = 0, hot = 0, size = 12.5) {
    const r = size * (1 + pop * .45); oval(c, x, y, r, r, hot ? '#ff8a35' : '#f8f1df', 2); text(c, String(n), x, y + r * .56, r * 1.5, hot ? '#2a0f04' : '#1d1a14');
  }

  /* ---- the mansion on the board ---- */
  // lamps: how many of the four are lit. a: 0 standing, 1 gone.
  function mansion(c, lamps, t, a = 0, o = {}) {
    if (a >= 1) return ruin(c, o);
    const ch = clamp(a * 1.5), st = v => mix(v, '#2a1a14', ch), sink = ease(a) * 58;
    c.save(); c.beginPath(); c.rect(-12, -40, 124, 130.5); c.clip(); c.translate(0, sink);
    if (a > 0) c.rotate(a * .03);
    // wings
    box(c, 4, 40, 92, 50, st('#cdbd98')); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(4, 40, 92, 50);
    poly(c, [[1, 41], [10, 26], [90, 26], [99, 41]], st('#7b2438'), 1.6);
    for (const x of [9, 79]) { box(c, x, 47, 12, 15, INK); box(c, x + 1.4, 48.4, 9.2, 12.2, a ? '#ff8a35' : '#ffd257'); box(c, x, 67, 12, 17, INK); box(c, x + 1.4, 68.4, 9.2, 14.2, a ? '#ff8a35' : '#ffd257'); }
    // portico
    box(c, 26, 30, 48, 60, st('#b3a27d')); box(c, 40, 56, 20, 34, INK); box(c, 41.6, 57.6, 16.8, 32.4, st('#5c2430')); oval(c, 54, 74, 1.4, 1.4, '#e0b24a', 0);
    box(c, 38, 36, 24, 14, INK); box(c, 39.4, 37.4, 21.2, 11.2, a ? '#ff8a35' : '#ffd257'); box(c, 49.3, 37, 1.4, 12, INK);
    for (const x of [24, 33, 61, 70]) { round(c, x, 28, 6.4, 62, 1, st('#f6eed8'), 1.5); box(c, x - 1.6, 86, 9.6, 4.4, st('#f6eed8')); }
    box(c, 24, 50, 52, 3.4, st('#f6eed8')); c.strokeRect(24, 50, 52, 3.4);
    poly(c, [[17, 30], [50, 4], [83, 30]], st('#f6eed8'), 1.8); poly(c, [[28, 27], [50, 10], [72, 27]], st('#d9c9a2'), 0);
    // what the owner deals in
    crest(c, o.crest || (FA.toad && FA.toad.crest) || 'key', st('#a8761c'));
    line(c, 'M50 4V-10', INK, 2.2); const f = o.still ? 0 : Math.sin(t / 260) * 1.4; shape(c, `M50 -10q7 ${-2 + f} 14 0v7q-7 ${2 + f} -14 0z`, st('#c9321c'), 1.3);
    c.restore();
    if (a > 0 && !o.plain) { const h = 104 * Math.min(1, a * 5) * (1 - a * .72); K.fire(c, 32, 90, 50, h * .82, t, 1, 'wide', o.still); K.fire(c, 68, 90, 50, h, t, 2, 'wide', o.still); } // kept inside the mansion's own plot
    box(c, 2, 89, 96, 5.6, '#e9ddbd'); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(2, 89, 96, 5.6);
    if (!a || lamps) [9, 31, 69, 91].forEach((x, k) => { const on = k < lamps; line(c, `M${x} 98V88`, INK, 3); if (on) glow(c, x, 83, 17, 1, 'hot'); oval(c, x, 83, 6, 6.6, on ? '#ffd257' : '#4a3f35', 1.8); if (on && !o.plain) K.fire(c, x, 88, 9, 12, t, k, 'one', o.still); });
  }
  // The sign on the mansion's front, about 22 wide around (50, 21).
  function crest(c, kind, col) {
    c.strokeStyle = c.fillStyle = col; c.lineJoin = c.lineCap = 'round'; c.lineWidth = 2.6; c.beginPath();
    if (kind === 'key') { c.arc(44, 21, 3.6, 0, 7); c.moveTo(47.6, 21); c.lineTo(59, 21); c.moveTo(55, 21); c.lineTo(55, 25); c.moveTo(58.6, 21); c.lineTo(58.6, 24.6); c.stroke(); }
    else if (kind === 'bag') { c.rect(44.5, 18.5, 11, 8); c.fill(); c.beginPath(); c.lineWidth = 1.8; c.arc(50, 18, 3.2, Math.PI, 0); c.stroke(); }
    else if (kind === 'weight') { c.moveTo(42, 21.5); c.lineTo(58, 21.5); c.stroke(); c.lineWidth = 3.4; c.beginPath(); for (const x of [43.5, 56.5]) { c.moveTo(x, 18); c.lineTo(x, 25); } c.stroke(); }
    else if (kind === 'percent') { c.lineWidth = 2.2; c.moveTo(46, 26); c.lineTo(54, 15.5); c.stroke(); for (const [x, y] of [[45.4, 18], [54.6, 23.6]]) { c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.stroke(); } }
    else if (kind === 'plain') { c.lineWidth = 2; c.rect(42.5, 16.4, 15, 9); c.stroke(); }
    else if (kind === 'mail') { c.lineWidth = 1.9; c.rect(43, 16.5, 14, 9.4); c.moveTo(43, 16.8); c.lineTo(50, 22); c.lineTo(57, 16.8); c.stroke(); }
    else if (kind === 'bolt') { c.moveTo(52.5, 12.5); c.lineTo(45, 21.6); c.lineTo(49.4, 21.6); c.lineTo(47.4, 28); c.lineTo(55.4, 18.8); c.lineTo(51, 18.8); c.closePath(); c.fill(); }
    else { c.lineWidth = 1.7; c.rect(45.4, 14.6, 9.4, 12); for (const y of [18, 20.8, 23.6]) { c.moveTo(47.6, y); c.lineTo(52.6, y); } c.stroke(); }
  }
  function ruin(c, o) {
    for (const [x, h] of [[5, 13], [17, 26], [31, 9], [62, 14], [74, 30], [87, 11]]) shape(c, `M${x} 91v${-h}l4 -3l3 4l4 -2v${h + 1}z`, '#3a2a23', 1.4);
    box(c, 2, 89, 96, 5.6, '#5a4a3a'); line(c, 'M50 90V58', INK, 5); line(c, 'M50 90V58', '#8a6a45', 2.4);
    c.save(); c.translate(50, 49); c.rotate(-.06); round(c, -29, -13, 58, 25, 2, '#f8f1df', 1.8); text(c, 'VACANT', 0, 7, 18, '#c9321c', { max: 50 }); c.restore();
  }
  function plot(c, a) { box(c, 0, 0, 100, 100, mix('#4d1c2b', '#6b7c4a', a)); c.strokeStyle = mix('#e0b24a', '#8a9a5a', a); c.lineWidth = 3; c.strokeRect(1.6, 1.6, 96.8, 96.8); box(c, 3, 91, 94, 6, mix('#3a1420', '#56663a', a)); }

  /* ---- sky ---- */
  function sky(c, x, y, w, h, d) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix('#0b1d26', '#5fb4c4', d)); g.addColorStop(.6, mix('#153b3c', '#ffcf8a', d)); g.addColorStop(1, mix('#1d4f45', '#ff9d5c', d)); c.fillStyle = g; c.fillRect(x, y, w, h);
    if (d < 1) { c.fillStyle = `rgba(248,241,223,${.7 * (1 - d)})`; for (let k = 0; k < w * h / 1500; k++) { const r = .5 + rnd(k + 9) * .8; c.fillRect(x + rnd(k) * w, y + rnd(k + 70) * h * .7, r, r); } }
  }
  function sun(c, x, y, r, d) { if (d <= 0) return; glow(c, x, y, r * 3.4, d); oval(c, x, y, r, r, '#fff1c0', 0); }
  // A far-off row of rooftops, w wide, standing on y.
  function skyline(c, x, y, w, u, col, win, seed = 0) {
    for (let k = 0, q = x - 10; q < x + w; k++) {
      const v = u * (.7 + rnd(k + seed) * .7), h = u * (.6 + rnd(k * 3 + seed) * .9); box(c, q, y - h, v + .6, h + 1, col);
      if (rnd(k + seed + 5) > .4) poly(c, [[q - 1, y - h + .5], [q + v / 2, y - h - u * .36], [q + v + 1, y - h + .5]], col); box(c, q + v * .66, y - h - u * .34, u * .13, u * .4, col);
      if (win && rnd(k * 7 + seed) > .45) { box(c, q + v * .3, y - h * .66, u * .16, u * .2, win); }
      q += v;
    }
  }

  /* ---- the balcony ---- */
  function view(c, x, y, w, h, dawn) {
    sky(c, x, y, w, h, dawn); sun(c, x + w * .5, y + h * (1.02 - .42 * ease(dawn)), h * .19, dawn);
    if (dawn < .9) { c.globalAlpha = 1 - dawn; oval(c, x + w * .94, y + h * .2, h * .08, h * .08, '#f8f1df', 0); c.globalAlpha = 1; }
    skyline(c, x, y + h, w, h * .4, mix('#1f4d3f', '#c9784f', dawn), mix('#5d7a4a', '#ffe08a', dawn), 3);
  }
  // s: {look, line, empty, burn 0..1, dawn 0..1, crowd:[{kind, at}], t, still, voiceless}
  function balcony(c, x, y, w, h, s) {
    const { t, still, dawn = 0 } = s;
    const B = s.burn || 0; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip(); if (B > 0) { view(c, x, y, w, h, 1); if (B < 1) torn(c, x, y, w, h, B); } if (B < 1) view(c, x, y, w, h, B ? 0 : dawn);
    const u = Math.min(h / 118, w / 290), mid = x + Math.min(w * .29, 62 * u + 26), half = Math.min(80 * u, mid - x + 34 * u);
    if (B < 1) {
      const L = x - 4, R = mid + half + 12 * u; c.save();
      // front of the house, tall window, curtains
      box(c, L, y, R - L, h, '#b9a985'); c.fillStyle = 'rgba(70,50,30,.16)'; for (let k = 0; k < 7; k++) c.fillRect(L, y + k * h / 6, R - L, 1.4);
      for (const q of [R - 13 * u]) { round(c, q, y - 6, 15 * u, h + 12, 2, '#efe5ca', 1.6); box(c, q + 4 * u, y, 1.6, h, '#cfc09a'); box(c, q + 9.6 * u, y, 1.6, h, '#cfc09a'); }
      const wx = mid - 58 * u, ww = 116 * u; round(c, wx - 5 * u, y - 8, ww + 10 * u, h + 20, 4, '#efe5ca', 1.6); box(c, wx, y - 2, ww, h + 4, '#f0b552'); box(c, wx, y - 2, ww, h * .4, '#f8cf74');
      for (const m of [-1, 1]) { const a = mid + m * 58 * u; c.fillStyle = '#8f2a3d'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a, y - 4); c.lineTo(a - m * 24 * u, y - 4); c.quadraticCurveTo(a - m * 18 * u, y + h * .5, a - m * 6 * u, y + h * .72); c.lineTo(a - m * 13 * u, y + h + 4); c.lineTo(a, y + h + 4); c.closePath(); c.fill(); c.stroke(); }
      c.save(); c.translate(mid, y + h - 13 * u); c.scale(u * .98, u * .98); FA.croak.lounge(c, s.look, t, { still, empty: s.empty }); c.restore();
      // stone rail
      const ry = y + h - 23 * u; box(c, L, ry + 5 * u, R - L, 30 * u, 'rgba(30,20,15,.35)');
      for (let q = L + 5; q < R - 4; q += 12 * u) { c.fillStyle = '#e6dab8'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.ellipse(q + 3 * u, ry + 13 * u, 3.4 * u, 8 * u, 0, 0, 7); c.fill(); c.stroke(); }
      round(c, L, ry, R - L + 4, 6.4 * u, 2, '#f6eed8', 1.5);
      if (s.name) plate(c, s.name, mid, y, h, u);
      c.restore();
    }
    // what he says
    if (s.line && B < 1) {
      const l = mid + half + 20 * u, bw = x + w - 8 - l; let px = Math.min(23, bw / 5.6), ls; K.font(c, px); ls = K.wrap(c, s.line, bw - 22);
      while ((ls.length > 3 || ls.length * px * 1.2 + 16 > h - 24) && px > 14) { px -= 1; K.font(c, px); ls = K.wrap(c, s.line, bw - 22); }
      // Still too tall for the smallest screens: let the words use more of the bubble, then shrink them, until all of it shows.
      if (ls.length * px * 1.2 + 16 > h - 4) for (px = 13.5; px >= 10; px -= .5) { K.font(c, px); ls = K.wrap(c, s.line, bw - 10); if (ls.length < 4 && ls.every(q => c.measureText(q).width <= bw - 10)) break; }
      const lh = px * 1.2, bh = ls.length * lh + 16, by = y + Math.max(8, (h - 26 - bh) * .42), pop = still ? 1 : .9 + .1 * K.out((s.said || 1e9) / 160);
      c.save(); c.translate(l, by + bh / 2); c.scale(pop, pop); c.translate(-l, -by - bh / 2);
      c.beginPath(); c.roundRect(l, by, bw, bh, 9); c.fillStyle = '#f8f1df'; c.strokeStyle = INK; c.lineWidth = 2; c.fill(); c.stroke();
      const ty = by + Math.min(bh * .5, bh - 16); poly(c, [[l + 1.6, ty - 5], [l - 13, ty + 5], [l + 1.6, ty + 7]], '#f8f1df'); c.beginPath(); c.moveTo(l, ty - 6); c.lineTo(l - 13, ty + 5); c.lineTo(l, ty + 8); c.stroke();
      ls.forEach((q, k) => text(c, q, l + bw / 2, by + 8 + lh * (k + .78), px, '#1d1a14')); c.restore();
    }
    c.restore(); if (B > 0 && B < 1) char(c, x, y, w, h, B);
    if (!s.behind) balconyFront(c, x, y, w, h, s);
  }
  // The line the fire has reached: everything below it has burned away, with the morning behind it.
  const edge = (q, y, h, p) => y + h + 14 - (h + 30) * p * 1.12 + Math.sin(q * .09) * 7 + Math.sin(q * .23) * 4;
  function torn(c, x, y, w, h, p) { c.beginPath(); c.moveTo(x - 9, y - 12); for (let q = -9; q <= w + 9; q += 5) c.lineTo(x + q, edge(q, y, h, p)); c.lineTo(x + w + 9, y - 12); c.clip(); }
  function char(c, x, y, w, h, p) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip(); torn(c, x, y, w, h, p); c.strokeStyle = 'rgba(50,20,5,.75)'; c.lineWidth = 16; c.beginPath(); for (let q = -9; q <= w + 9; q += 5) c.lineTo(x + q, edge(q, y, h, p) - 3); c.stroke(); c.restore();
    c.strokeStyle = '#ff8a2a'; c.lineWidth = 4; c.beginPath(); for (let q = 0; q <= w; q += 5) c.lineTo(x + q, Math.min(y + h, Math.max(y, edge(q, y, h, p)))); c.stroke();
  }
  // The freed neighbors below him, and his name plate in front of them.
  function balconyFront(c, x, y, w, h, s) {
    const u = Math.min(h / 118, w / 290), mid = x + Math.min(w * .29, 62 * u + 26); if (!(s.crowd || []).length) return;
    c.save(); c.beginPath(); c.roundRect(x, y - 30, w, h + 30, 10); c.clip(); crowd(c, x, y + h, w, s.crowd, s.t, { still: s.still, z: clamp(h / 150, .62, .95), wild: s.wild }); if (s.name && !s.burn) plate(c, s.name, mid, y, h, u); c.restore();
  }
  // His brass name plate, on the rail and in front of the crowd until the fire takes it.
  function plate(c, name, mid, y, h, u) {
    const px = Math.max(12.5, 12.5 * u); K.font(c, px); const pw = c.measureText(name).width + px * 1.3, ph = px * 1.45, py = Math.min(y + h - 20 * u, y + h - ph - 1.5);
    round(c, mid - pw / 2, py, pw, ph, 3, '#f0c04a', 1.6); text(c, name, mid, py + ph / 2 + px * .4, px, '#1d1a14');
  }
  // One face and one lit match for every free home, filling from the middle outward.
  function crowd(c, x, y, w, list, t, o = {}) {
    const z = o.z || .7, spots = o.spots || (o.spots = seats(24)), step = w / 12.9;
    list.map((p, k) => ({ ...p, ...spots[k % 24], k })).sort((a, b) => a.row - b.row).forEach(p => {
      const age = o.still ? 1 : clamp((t - p.at) / 260), px = x + w / 2 + p.u * step, bob = o.still ? 0 : Math.abs(Math.sin(t / 170 + p.k * 1.3)) * 2.6 * z * (o.wild || 1);
      const py = y - (p.row ? 3 : 14) * z - bob + (1 - K.out(age)) * 34 * z;
      c.save(); c.translate(px, py); c.scale(z, z);
      const s = p.k % 2 ? 1 : -1, k = FA.folk.CAST[p.kind], f = o.still ? 0 : Math.floor(t / 90 + p.k) % 4;
      K.sprite(c, `crowd${p.kind}${s}${f}`, z, [-28, -34, 56, 60], q => { K.limb(q, [[s * 8, 14], [s * 15, 2], [s * 13, -11]], 4.6, k.sleeve); K.spark(q, s * 13, -10, 11, s * .1, f * 137, { hold: true, w: 2, still: o.still }); shape(q, 'M-13 24C-14 12 -8 8 0 8S14 12 13 24Z', k.torso, 1.4); FA.folk.face(q, p.kind, 'cheer', { still: true }); }); c.restore();
    });
  }
  function seats(n) { const o = []; for (let k = 0; k < n / 2; k++) { const s = k % 2 ? 1 : -1, q = Math.ceil(k / 2) * s; o.push({ u: q - .25, row: 1 }, { u: q + .25 + (s > 0 ? 0 : 0), row: 0 }); } return o; }

  FA.town = { house, slab, badge, mansion, plot, sky, sun, skyline, balcony, balconyFront, edge, crest, crowd, seats, PAPER, ROOF, SLAB: H };
})(window.FA);
