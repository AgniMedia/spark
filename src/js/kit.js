// Drawing helpers shared by every scene.
(function (FA) {
  const INK = '#17201d';
  const cache = new Map();
  const path = d => { let p = cache.get(d); if (!p) { if (cache.size > 1500) cache.clear(); cache.set(d, p = new Path2D(d)); } return p; };
  // Filled shape with the ink outline used on everything in the foreground.
  function shape(c, d, fill, lw = 1.5, ink = INK) {
    const p = path(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
  }
  const line = (c, d, col = INK, lw = 1.5) => { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(path(d)); };
  function oval(c, x, y, rx, ry, fill, lw = 1.5, ink = INK, rot = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); }
  }
  const box = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
  function round(c, x, y, w, h, r, fill, lw = 0, ink = INK) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); }
  }
  function poly(c, pts, fill, lw = 0, ink = INK) {
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
  }
  // A five-pointed star.
  const star = (c, x, y, r, fill, lw = 1.4, ink = INK) => poly(c, [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), fill, lw, ink);
  // An arm or a leg: a thick line with an ink edge.
  function limb(c, pts, w, col, lw = 1.5) {
    c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else pts.slice(1).forEach(p => c.lineTo(p[0], p[1]));
    c.strokeStyle = INK; c.lineWidth = w + lw * 2; c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
  }
  const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mixes = new Map();
  function mix(a, b, t) {
    t = t <= 0 ? 0 : t >= 1 ? 1 : Math.round(t * 32) / 32;
    if (!t) return a; if (t === 1) return b;
    const k = a + b + t; let v = mixes.get(k);
    if (!v) { const p = rgb(a), q = rgb(b); mixes.set(k, v = '#' + p.map((n, i) => Math.round(n + (q[i] - n) * t).toString(16).padStart(2, '0')).join('')); }
    return v;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
  const out = t => (t = clamp(t), 1 - (1 - t) ** 3);
  // Steady pseudo-random number, so drawings never flicker between frames.
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  const F = { head: 'Anton, Impact, sans-serif', text: 'Barlow, system-ui, sans-serif' };
  const font = (c, px, face = 'head', wt = 400) => { c.font = `${face === 'text' ? wt : 400} ${px}px ${F[face]}`; };
  // Draws one line, shrinking it only if it would not fit.
  function text(c, s, x, y, px, col, o = {}) {
    const { face = 'head', wt = 600, align = 'center', max = 0, base = 'alphabetic', space = 0 } = o;
    font(c, px, face, wt);
    if ('letterSpacing' in c) c.letterSpacing = space + 'px';
    let w = c.measureText(s).width;
    if (max && w > max) { px *= max / w; font(c, px, face, wt); w = max; }
    c.fillStyle = col; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    return { w, px };
  }
  function wrap(c, s, max) {
    const o = []; let l = '';
    for (const w of s.split(' ')) { const n = l ? l + ' ' + w : w; if (l && c.measureText(n).width > max) { o.push(l); l = w; } else l = n; }
    if (l) o.push(l);
    // No single short word left alone on the last line.
    if (o.length > 1) {
      const a = o[o.length - 2].split(' '), b = o[o.length - 1];
      if (a.length > 2 && b.length < 8 && c.measureText(a[a.length - 1] + ' ' + b).width < max) { const m = a.pop(); o[o.length - 2] = a.join(' '); o[o.length - 1] = m + ' ' + b; }
    }
    return o;
  }

  // Flames, drawn as paper-cut tongues. x is the middle and y the base; t in ms.
  function tongue(c, x, y, w, h, lean, col) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x - w / 2, y);
    c.bezierCurveTo(x - w * .62, y - h * .42, x - w * .12 + lean * .3, y - h * .55, x + lean, y - h);
    c.bezierCurveTo(x + w * .1 + lean * .5, y - h * .7, x + w * .68, y - h * .42, x + w / 2, y);
    c.quadraticCurveTo(x, y + w * .16, x - w / 2, y); c.fill();
  }
  function flames(c, x, y, w, h, t, seed = 0, n = 0, still = false) {
    n = n || Math.max(1, Math.round(w / (h * .42)));
    if (still) t = seed * 90;
    for (const [col, sw, sh] of [['#c9321c', 1.12, 1.12], ['#ff8a35', .86, .86], ['#ffd257', .54, .56], ['#fff4cf', .26, .28]])
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? .5 : i / (n - 1), q = seed * 7 + i * 3.1;
        const pulse = .76 + .24 * Math.sin(t / 90 + q) * Math.cos(t / 137 + q * 1.7), edge = .62 + .38 * Math.sin(Math.PI * (.12 + u * .76));
        const fw = (n === 1 ? w : w / (n - 1) * 1.15) * sw;
        tongue(c, x + (u - .5) * (n === 1 ? 0 : w - w / n), y, fw, h * sh * pulse * edge * (.8 + .4 * rnd(q)), Math.sin(t / 150 + q) * h * .12, col);
      }
  }
  // The same flames as a loop of ready-made pictures. A phone draws one picture where it would otherwise fill 20 shapes.
  const FRAMES = 16; let fires = {};
  function fireFrame(kind, f) {
    const id = kind + f; if (fires[id]) return fires[id];
    const cv = document.createElement('canvas'), s = px * (kind === 'one' ? .5 : .8); cv.width = Math.ceil(120 * s); cv.height = Math.ceil(124 * s); const q = cv.getContext('2d'); q.scale(s, s);
    const a = f / FRAMES * Math.PI * 2, n = kind === 'one' ? 1 : 5;
    for (const [col, sw, sh] of [['#c9321c', 1.12, 1.1], ['#ff8a35', .86, .84], ['#ffd257', .54, .54], ['#fff4cf', .26, .27]])
      for (let i = 0; i < n; i++) { const u = n === 1 ? .5 : i / (n - 1), z = i * 2.4 + .7, h = 100 * sh * (n === 1 ? .86 : .5 + .42 * Math.sin(Math.PI * (.12 + u * .76))) * (.9 + .14 * Math.sin(a * 2 + z) * Math.cos(a + z * 1.7)); tongue(q, 60 + (u - .5) * (n === 1 ? 0 : 80), 112, (n === 1 ? 56 : 29) * sw, h, Math.sin(a + z) * h * .13, col); }
    return fires[id] = cv;
  }
  // x is the middle and y the base. kind: 'wide' for a pile or a house, 'one' for a single flame.
  function fire(c, x, y, w, h, t, seed = 0, kind = 'wide', still = false) { if (h < 1) return; c.drawImage(fireFrame(kind, still ? 3 : (Math.floor(t / 45) + seed * 5) % FRAMES), x - w * .6, y - h * 1.12, w * 1.2, h * 1.24); }
  // The spark: always drawn as a lit matchstick. (x, y) is the foot of the stick.
  function spark(c, x, y, len, ang, t, o = {}) {
    const { lit = true, still = false, w = len * .13, hold = false } = o;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = w + (hold ? 1.6 : 2.6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke();
    c.strokeStyle = '#ecc88e'; c.lineWidth = w; c.stroke();
    oval(c, 0, -len, w * .95, w * 1.25, '#c9321c', hold ? .8 : 1.3);
    c.rotate(-ang * .8);
    if (lit) flames(c, Math.sin(ang * .8) * len * .0, 0, 0, 0, t);
    c.restore();
    if (lit) { const hx = x + Math.sin(ang) * len, hy = y - Math.cos(ang) * len; flames(c, hx, hy + w * .9, w * 2.7, w * 5.4, t, x * .13 + y * .07, 1, still); }
  }
  const glows = {};
  function glow(c, x, y, r, a = 1, tint = 'warm') {
    const g = glows[tint] || (glows[tint] = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d'), k = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      const s = tint === 'smoke' ? [[0, 'rgba(16,10,9,.85)'], [.5, 'rgba(20,13,11,.45)'], [1, 'rgba(20,13,11,0)']] : tint === 'hot' ? [[0, 'rgba(255,214,120,.95)'], [.25, 'rgba(255,150,50,.55)'], [1, 'rgba(220,60,10,0)']] : [[0, 'rgba(255,205,110,.6)'], [.4, 'rgba(255,170,70,.25)'], [1, 'rgba(255,140,50,0)']];
      s.forEach(([o, v]) => k.addColorStop(o, v)); q.fillStyle = k; q.fillRect(0, 0, 128, 128); return cv;
    })());
    const old = c.globalAlpha, op = c.globalCompositeOperation; c.globalAlpha = old * clamp(a); if (tint !== 'smoke') c.globalCompositeOperation = 'lighter';
    c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = old; c.globalCompositeOperation = op;
  }
  // Drawings that repeat are kept as pictures, so a phone only draws each one once.
  let kept = new Map(), px = 2;
  function sprite(c, key, z, [l, t, w, h], draw) {
    const s = z * px, id = key + '@' + s.toFixed(3); let cv = kept.get(id);
    if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * s) + 2; cv.height = Math.ceil(h * s) + 2; const q = cv.getContext('2d'); q.scale(s, s); q.translate(-l, -t); draw(q); if (kept.size > 700) kept.clear(); kept.set(id, cv); }
    if (c) c.drawImage(cv, l, t, cv.width / s, cv.height / s); // with no canvas, it is only made ready
  }
  const density = d => { if (d !== px) { px = d; kept.clear(); fires = {}; } };
  FA.kit = { star, sprite, density, INK, path, shape, line, oval, box, round, poly, limb, mix, clamp, ease, out, rnd, font, text, wrap, flames, tongue, fire, fireFrame, FRAMES, spark, glow };
})(window.FA = window.FA || {});
