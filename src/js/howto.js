// The rules, in three sentences on one card. FA.howto.card(done) shows it; done runs when the player leaves.
// The one rule: a number is how many fires next door that home needs. A spark frees any home. The mansion counts down freed homes.
(function (FA) {
  const K = FA.kit, T = FA.town, F = FA.folk, A = FA.sound, $ = i => document.getElementById(i), el = $('rules'), cardEl = $('card');
  let done = null;
  // Small drawings in tiles of 100. An arrow means a free neighbor helping the home it points at.
  const at = (q, x, y, f) => { q.save(); q.translate(x, y); q.beginPath(); q.roundRect(1, 1, 98, 98, 7); q.clip(); f(); q.restore(); };
  const freeHome = (q, x, y, k, n) => at(q, x, y, () => { T.house(q, n, true); q.translate(50, 93); F.resident(q, k, 1, { mood: 'cheer', still: true }); });
  const billed = (q, x, y, k, n, hot, bills = 2) => at(q, x, y, () => { T.house(q, n, false); q.save(); q.translate(50, 93); F.resident(q, k, bills, { t: 0, still: true }); T.slab(q, 0, -39, 0, '', { hot: hot || bills < 2 }); if (bills > 1) T.slab(q, 0, -39 - T.SLAB, 1, '', { hot }); q.restore(); if (!hot) T.badge(q, bills, 50, 37, 0, 0, 18); });
  const arrow = (q, x, y, turn) => { q.save(); q.translate(x, y); q.rotate(turn * Math.PI / 2); K.oval(q, 0, 0, 17, 17, '#ff8a35', 2); K.poly(q, [[-8, -4], [0, -4], [0, -10], [11, 0], [0, 10], [0, 4], [-8, 4]], '#fff6e2', 0); q.restore(); };
  const PICS = [ // [width, height, draw]
    [320, 100, q => { ['owl', 'mouse', 'hen'].forEach((k, i) => { billed(q, i * 110, 0, k, 5 + i, !i, i ? 1 : 2); q.save(); q.globalAlpha = .9; q.beginPath(); q.roundRect(i * 110 + 3, 3, 94, 94, 7); q.lineWidth = i ? 4 : 6; q.strokeStyle = i ? '#ff8a35' : '#ffd257'; q.stroke(); q.restore(); }); K.glow(q, 74, 22, 34, .8, 'hot'); K.spark(q, 62, 62, 44, .26, 0, { still: true, w: 6 }); }],
    [320, 100, q => { freeHome(q, 0, 0, 'badger', 1); billed(q, 110, 0, 'owl', 7); freeHome(q, 220, 0, 'hen', 2); arrow(q, 105, 50, 0); arrow(q, 215, 50, 2); }],
    [100, 100, q => at(q, 0, 0, () => { T.plot(q, 0); T.mansion(q, 0, 0, 0, { still: true }); T.badge(q, FA.rules.FALL, 50, 62, 0, 0, 23); })]
  ];
  function card(fn) {
    done = fn || null; el.hidden = false; const d = Math.min(3, devicePixelRatio || 1), z = innerHeight < 620 ? .7 : innerHeight < 700 ? .8 : .95;
    [...cardEl.querySelectorAll('canvas')].forEach((v, k) => { const [w, h, draw] = PICS[k], s = z; v.style.width = w * s + 'px'; v.style.height = h * s + 'px'; v.width = Math.ceil(w * s * d); v.height = Math.ceil(h * s * d); const q = v.getContext('2d'); q.setTransform(s * d, 0, 0, s * d, 0, 0); q.clearRect(0, 0, w, h); draw(q); });
    $('cardgo').focus({ preventScroll: true });
  }
  function leave() { el.hidden = true; const f = done; done = null; if (f) f(); }
  $('cardgo').onclick = () => { A.wake(); A.tap(); leave(); };
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) leave(); });
  FA.howto = { card };
})(window.FA);
