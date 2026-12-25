// The Croakwells. One toad's body, dressed for each day's job: FA.toad.wear names the costume in WEAR.
// Drawn around (0,0) at the feet, about 100 units tall, with room above for a tall hat.
(function (FA) {
  const { INK, shape, line, oval, limb, poly, round, rnd, text } = FA.kit;
  const SKIN = '#96714a', DARK = '#6b4c2f', BELLY = '#d8bb8e';
  // What each of them wears and holds. body, shade and sleeve are cloth; trim is the accent; crest is on the mansion (town.js).
  const WEAR = {
    lord: { style: 'robe', body: '#7b2438', shade: '#5c1829', trim: '#e0b24a', prop: 'keys' },
    plain: { style: 'robe', body: '#b5562a', shade: '#8d3f1d', trim: '#f1e6c6', prop: '' },
    penny: { style: 'apron', body: '#efe3c8', shade: '#d3c19a', trim: '#3f8a58', hat: 'cap', prop: 'bag', shoe: '#4a3a2c' },
    madame: { style: 'gown', body: '#8e3a9d', shade: '#6d2a7b', trim: '#ffd86b', sleeve: '#f3a3c6', hat: 'plume', prop: 'fan', shoe: '#ffd86b' },
    chip: { style: 'vest', body: '#454f5a', shade: '#333b44', sleeve: '#a9c9df', trim: '#a9c9df', hat: 'headset', prop: 'phone', shoe: '#f5f0e2' },
    chairman: { style: 'suit', body: '#3b4260', shade: '#2a3048', trim: '#c9321c', hat: 'monocle', prop: 'laptop', shoe: '#231d1b' },
    bill: { style: 'fur', body: '#e3cfa8', shade: '#c2a878', trim: '#5a3d7a', hat: 'hard', prop: 'plug', shoe: '#5a3d7a' },
    reginald: { style: 'cardigan', body: '#7f8045', shade: '#626331', trim: '#f1e6c6', hat: 'visor', prop: 'stamp', shoe: '#4a3a2c' }
  };
  const BUILD = { w: 25, belly: 37 };
  const costume = o => WEAR[o && o.wear || FA.toad && FA.toad.wear || 'lord'] || WEAR.lord;
  function wart(c, x, y, r) { oval(c, x, y, r, r * .85, DARK, 0); oval(c, x - r * .25, y - r * .3, r * .4, r * .3, '#b58d62', 0); }

  // look: smug, oneeye, worry, panic, yawn
  function head(c, look, t, still, W) {
    const sway = still ? 0 : Math.sin(t / 700) * .4;
    // jowls run wider than the skull
    shape(c, `M-30 3C-34 -6 -29 -15 -21 -17C-19 -20 -10 -20 -7 -17Q0 -18.6 7 -17C10 -20 19 -20 21 -17C29 -15 34 -6 30 3C28 13 15 17 0 17S-28 13 -30 3Z`, SKIN, 1.8);
    shape(c, `M-25 7C-20 13 20 13 25 7C24 15 14 18 0 18S-24 15 -25 7Z`, BELLY, 0);
    if (W) under(c, W);
    for (const s of [-1, 1]) {
      const x = s * 14, y = -16, wide = look === 'panic', open = wide ? 1 : look === 'worry' ? .93 : look === 'oneeye' ? (s > 0 ? .8 : .06) : look === 'yawn' ? 0 : .34;
      oval(c, x, y, 10.4, 10, SKIN, 1.8);
      if (open > .05) {
        const r = wide ? 8.6 : 7.4; oval(c, x, y + .6, r, r, '#fbf2cf', 1.3);
        const px = look === 'worry' ? Math.sin(t / 260) * (still ? 0 : 2.2) : look === 'oneeye' ? -1.5 : wide ? 0 : -1, py = wide ? 0 : 1.6;
        oval(c, x + px, y + .6 + py, wide ? 2.4 : 4.3, wide ? 2.4 : 2.5, INK, 0);
        if (open < 1) {
          c.save(); c.beginPath(); c.ellipse(x, y + .6, r + .6, r + .6, 0, 0, 7); c.clip(); c.fillStyle = '#7e5c39'; const h = y + .6 - r + r * 2 * (1 - open); c.fillRect(x - 11, y - 12, 22, h - y + 12); c.restore();
          const half = Math.sqrt(Math.max(4, r * r - (h - y - .6) ** 2)); line(c, `M${x - half} ${h}Q${x} ${h + 1.4} ${x + half} ${h}`, INK, 1.7);
        }
      } else { oval(c, x, y + .6, 7.8, 7.8, '#7e5c39', 1.2); line(c, `M${x - 7.4} ${y + 2.8}Q${x} ${y + 6.4} ${x + 7.4} ${y + 2.8}`, INK, 1.8); }
      line(c, `M${x - s * 7} ${y + 10.6}q${s * 7} 2.6 ${s * 12} -1.8`, DARK, 1.1); // bags under the eyes
    }
    line(c, 'M-2.4 -7.6l.4 1.2M2.4 -7.6l-.4 1.2', INK, 1.8);
    for (const [x, y, r] of [[-27, -3, 2.1], [27, -5, 1.8], [-23, -9, 1.5], [24, 2, 1.5], [0, -13, 1.6], [-5, -11, 1.1], [6, -10.6, 1.2], [-20, 11, 1.6], [18, 13, 1.4]]) wart(c, x, y, r);
    if (look === 'panic') { shape(c, 'M-15 1Q0 -5 15 1Q17 13 0 14Q-17 13 -15 1Z', '#4a1a1d', 1.8); shape(c, 'M-8 11Q0 4.6 8 11Q0 14.4 -8 11Z', '#c9636a', 0); }
    else if (look === 'yawn') { shape(c, 'M-13 -1Q0 -8 13 -1Q18 15 0 16Q-18 15 -13 -1Z', '#4a1a1d', 1.8); shape(c, 'M-8 12Q0 4 8 12Q0 16 -8 12Z', '#c9636a', 0); }
    else if (look === 'worry') line(c, 'M-21 4q5 -4 10.5 0t10.5 0t10.5 0t9 -1', INK, 2);
    else { line(c, `M-26 ${1 + sway}Q-22 5 -12 5Q4 6.4 19 ${2.6}Q25 .6 27 -3`, INK, 2.1); line(c, 'M25 -4.4q3 .2 3.6 2.4', INK, 1.4); }
    if (W) over(c, W);
    if (look === 'worry' || look === 'panic') for (const [x, y, k] of [[-32, -17, 1], [33, -14, .8], [-1, -24, .7], [38, -25, 1]].slice(0, look === 'panic' ? 4 : 2)) { const d = still ? 0 : (t / 500 + k) % 1 * 5; shape(c, `M${x} ${y + d}q-4 5.6 0 6.8q4 -1.2 0 -6.8z`, '#9fdcec', 1.1); }
  }
  function mitt(c, x, y, a = 0, s = 1) { // three thick fingers
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, 1);
    for (const g of [-.75, 0, .75]) limb(c, [[0, 0], [Math.sin(g) * 6.4, -Math.cos(g) * 6.4]], 3, SKIN, 1.1);
    oval(c, 0, 1, 4, 3.8, SKIN, 0); c.restore();
  }
  function ring(c, x, y, t, still, r = 9) { // the giant key ring
    const a = still ? 0 : Math.sin(t / 240) * .12; c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.arc(0, r, r, 0, 7); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#d9dfe0'; c.lineWidth = 2.2; c.stroke();
    [-.9, -.3, .3, .9].forEach((g, i) => { c.save(); c.translate(Math.sin(g) * r, r + Math.cos(g) * r); c.rotate(-g * .5 + a * (i + 1)); shape(c, 'M-1.6 0h3.2v10h3.4v2.6h-3.4v1.6h2.6v2.4h-5.8z', ['#e0b24a', '#c7ced0', '#e0b24a', '#b9793a'][i], 1.1); oval(c, 0, 0, 3.2, 3.2, ['#e0b24a', '#c7ced0', '#e0b24a', '#b9793a'][i], 1.1); c.restore(); });
    c.restore();
  }
  function slipper(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, 1); shape(c, 'M-6 0C-7 -6 1 -7 5 -5C12 -5 15 -1 14 1.6H-6Z', '#b98a2f', 1.5); shape(c, 'M1 -6C8 -7 14 -3 14 1.6H3Z', '#e0b24a', 1.2); oval(c, 9, -5.4, 2.6, 2.4, '#f6e3b8', 1); c.restore(); }
  function foot(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, 1); shape(c, 'M-5 1C-5 -5 2 -5 5 -3.4L15 -2.6L12 -.4L16 1L11 1.8L13 4L-3 3.4Z', SKIN, 1.4); c.restore(); }

  function shoe(c, x, y, s, a, W) { if (!W.shoe) return slipper(c, x, y, s, a); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, 1); shape(c, 'M-6 0C-7 -7 2 -7.4 5 -5C12 -5 15.6 -2 14.6 1.4H-6Z', W.shoe, 1.5); line(c, 'M-6 1.8H14.6', INK, 2.6); c.restore(); }

  // The one who isn't a pear: wide shoulders, a pinched waist and a skirt that sweeps the floor, all in sequins, under a feather boa.
  function gown(c, W, top, hem) {
    const h = hem - top, y = top + h * .46, d = `M-24 ${top}C-27 ${top + h * .24} -11 ${y - 6} -11.5 ${y}C-13 ${y + h * .2} -34 ${hem - h * .3} -44 ${hem + 1}Q-22 ${hem + 8} 0 ${hem + 4}T44 ${hem + 1}C34 ${hem - h * .3} 13 ${y + h * .2} 11.5 ${y}C11 ${y - 6} 27 ${top + h * .24} 24 ${top}Z`;
    shape(c, d, W.body, 1.8); shape(c, `M15 ${top + 2}C25 ${top + h * .24} 8 ${y - 6} 8 ${y}C9 ${y + h * .2} 24 ${hem - h * .3} 27 ${hem + 5}L43 ${hem + .4}C33 ${hem - h * .3} 12.5 ${y + h * .2} 11 ${y}C10.6 ${y - 6} 26 ${top + h * .24} 23.4 ${top + 1}Z`, W.shade, 0);
    c.save(); c.beginPath(); c.moveTo(-22, top); c.bezierCurveTo(-25, top + h * .24, -10, y - 6, -10, y); c.bezierCurveTo(-12, y + h * .2, -32, hem - h * .3, -41, hem); c.lineTo(41, hem); c.bezierCurveTo(32, hem - h * .3, 12, y + h * .2, 10, y); c.bezierCurveTo(10, y - 6, 25, top + h * .24, 22, top); c.closePath(); c.clip();
    for (let k = 0; k < 80; k++) { const q = rnd(k) * .98; oval(c, (rnd(k + 90) - .5) * 86, top + 6 + q * (h - 6), 1.25, 1.25, k % 4 ? W.trim : '#fff6e2', 0); } c.restore();
    line(c, `M-11.6 ${y}Q0 ${y + 4} 11.6 ${y}`, INK, 5.6); line(c, `M-11.6 ${y}Q0 ${y + 4} 11.6 ${y}`, W.trim, 3.2);
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (k / 8), x = Math.cos(a) * 25, v = top + 1 + Math.sin(a) * 9; oval(c, x, v, 6.4, 5.8, W.sleeve, 1.3); line(c, `M${x - 2.6} ${v + 1}q2.6 2.6 5.2 0`, '#d9779f', 1.2); }
  }
  // One pear-shaped body, dressed for the job: narrow at the top and very wide at the hem.
  function body(c, W, top, hem, b) {
    if (W.style === 'gown') return gown(c, W, top, hem);
    const w = b.w, q = b.belly, mid = (top + hem) / 2 + 4, side = y => w + (q - w) * Math.min(1, (y - top) / (hem - top) * 1.25), d = `M${-w} ${top}C${-w - 4} ${top + 14} ${-q - 2} ${hem - 28} ${-q} ${hem}Q0 ${hem + 6} ${q} ${hem}C${q + 2} ${hem - 28} ${w + 4} ${top + 14} ${w} ${top}Z`;
    if (W.style === 'fur') for (let k = 0; k <= 7; k++) { const y = top + (hem - top) * k / 7; for (const s of [-1, 1]) oval(c, s * side(y), y, 5.4, 5.4, W.body, 1.6); if (k < 7) oval(c, -q + 5 + k * (q * 2 - 10) / 6, hem + 2, 6, 5, W.body, 1.6); }
    shape(c, d, W.body, W.style === 'fur' ? 0 : 1.8);
    shape(c, `M${w * .62} ${top}C${w + 4} ${top + 14} ${q - 3} ${hem - 28} ${q - 1.4} ${hem - .6}Q${q * .7} ${hem + 2.6} ${q * .45} ${hem + 3}C${q * .55} ${hem - 24} ${w * .8} ${top + 20} ${w * .62} ${top}Z`, W.shade, 0);
    const neck = () => shape(c, `M-9.5 ${top - 1}Q0 ${top + 14} 9.5 ${top - 1}Z`, BELLY, 1.2);
    if (W.style === 'robe') {
      for (let i = 0; i < 11; i++) { const y = top + 14 + rnd(i) * (hem - top - 20), x = (rnd(i + 40) - .5) * (w + (q - w) * (y - top) / (hem - top)) * 1.7; if (Math.abs(x) > 7) { oval(c, x, y, 1.7, 1.7, W.trim, 0); oval(c, x + .7, y + .3, .8, .8, W.body, 0); } }
      shape(c, `M-15 ${top - 1}Q-3 ${top + 24} -5 ${hem + 3.4}L5 ${hem + 3.6}Q4 ${top + 24} 15 ${top - 1}L9 ${top - 2}Q0 ${top + 13} -9 ${top - 2}Z`, W.trim, 1.5); neck();
      const y = mid, e = (w + q) / 2 + .6; line(c, `M${-e} ${y - 1}Q0 ${y + 6} ${e} ${y - 1}`, INK, 6); line(c, `M${-e} ${y - 1}Q0 ${y + 6} ${e} ${y - 1}`, W.trim, 3.4);
      shape(c, `M-1 ${y + 1}l-7 14l5 2l4 -13l5 12l5 -3l-8 -13z`, W.trim, 1.3);
    } else if (W.style === 'apron') {
      neck(); line(c, `M-13 ${top}L-15 ${top + 13}M13 ${top}L15 ${top + 13}`, INK, 5); line(c, `M-13 ${top}L-15 ${top + 13}M13 ${top}L15 ${top + 13}`, W.trim, 2.8);
      shape(c, `M-17 ${top + 12}H17L${q * .8} ${mid + 2}Q${q * .84} ${hem - 6} ${q * .72} ${hem + 1}Q0 ${hem + 6} ${-q * .72} ${hem + 1}Q${-q * .84} ${hem - 6} ${-q * .8} ${mid + 2}Z`, W.trim, 1.6); shape(c, `M-12 ${mid + 1}H12V${mid + 9}Q0 ${mid + 13} -12 ${mid + 9}Z`, '#326f47', 1.3);
    } else if (W.style === 'track') {
      for (const s of [-1, 1]) for (const k of [4, 8.4]) line(c, `M${s * (w - k)} ${top + 1}Q${s * (q - k + 1)} ${mid - 4} ${s * (q - k)} ${hem + 1}`, W.trim, 1.8);
      line(c, `M0 ${top + 6}V${hem + 3}`, INK, 1.8); shape(c, `M-13 ${top - 1}L0 ${top + 11}L13 ${top - 1}L8 ${top - 3}L0 ${top + 5}L-8 ${top - 3}Z`, W.trim, 1.4);
      line(c, `M-8 ${top + 2}Q-6 ${top + 18} 1 ${top + 21}Q8 ${top + 17} 8 ${top + 2}`, '#c9321c', 1.7); oval(c, 2, top + 24, 4, 3.4, '#d9dfe0', 1.3); round(c, 3, top + 20.8, 6, 3, 1, '#d9dfe0', 1.2);
    } else if (W.style === 'vest') {
      shape(c, `M-10 ${top - 2}L0 ${top + 10}L10 ${top - 2}L7 ${top - 4}H-7Z`, W.trim, 1.3); line(c, `M0 ${top + 9}V${hem + 3}`, INK, 2.8); line(c, `M0 ${top + 9}V${hem + 3}`, '#d9dfe0', 1);
      for (const s of [-1, 1]) line(c, `M${s * 12} ${mid + 4}l${s * 10} 5`, INK, 1.7); round(c, 9, top + 11, 9, 5, 1.4, '#e2a233', 1.1);
    } else if (W.style === 'suit') {
      c.save(); c.beginPath(); c.moveTo(-w, top); c.lineTo(w, top); c.lineTo(q, hem); c.lineTo(-q, hem); c.clip(); c.strokeStyle = 'rgba(225,230,245,.42)'; c.lineWidth = .9; for (let k = -6; k <= 6; k++) { c.beginPath(); c.moveTo(k * 4.4, top); c.lineTo(k * 6.6, hem + 4); c.stroke(); } c.restore();
      shape(c, `M-12 ${top - 1}L0 ${top + 22}L12 ${top - 1}L7 ${top - 3}H-7Z`, '#f8f1df', 1.3); shape(c, `M-3 ${top + 1}H3L2 ${top + 5}L4 ${top + 16}L0 ${top + 21}L-4 ${top + 16}L-2 ${top + 5}Z`, W.trim, 1.2);
      for (const s of [-1, 1]) shape(c, `M${s * 12} ${top - 1}L0 ${top + 23}L${s * 10} ${top + 17}L${s * 8} ${top + 12}L${s * 18} ${top + 10}Z`, W.shade, 1.3); for (const k of [0, 8]) oval(c, 0, mid + 2 + k, 1.5, 1.5, W.trim, .8);
    } else if (W.style === 'fur') {
      for (let i = 0; i < 26; i++) { const y = top + 5 + rnd(i) * (hem - top - 8), x = (rnd(i + 60) - .5) * side(y) * 1.8; line(c, `M${x} ${y}q1.4 2.6 3.6 2.4`, W.shade, 1.5); }
      shape(c, `M-9 ${top - 1}L-6 ${hem + 4}H6L9 ${top - 1}Z`, W.trim, 1.4); neck(); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) oval(c, s * (13 - k * 1.3), top + 2 + k * 6.4, 4.8, 4.8, W.body, 1.4);
    } else {
      shape(c, `M-12 ${top - 1}L0 ${top + 24}L12 ${top - 1}L7 ${top - 3}H-7Z`, '#f8f1df', 1.3); shape(c, `M-1.6 ${top + 3}h3.2l1.6 13l-3.2 4l-3.2 -4z`, '#a5473a', 1.1); line(c, `M0 ${top + 24}V${hem + 3}`, INK, 1.7); for (const k of [29, 35]) if (top + k < hem) oval(c, 3.6, top + k, 1.5, 1.5, W.trim, .9);
      for (const s of [-1, 1]) round(c, s * 19 - 6, mid + 5, 12, 8, 1.4, W.shade, 1.3); shape(c, `M-22 ${mid + 6}v-7h2.4v-3.6h3.6v3.6h2.4v7z`, '#c9321c', 1.1);
    }
  }
  function under(c, W) { // worn below the eyes
    if (W.hat === 'plume') { // a gym sweatband with three tall feathers
      for (const [x, a, l, k] of [[8, .42, 30, '#d9779f'], [-6, -.3, 32, '#d9779f'], [1, .06, 40, W.sleeve]]) { c.save(); c.translate(x, -15); c.rotate(a); shape(c, `M0 0C-9 ${-l * .4} -8 ${-l * .9} 3 ${-l}C10 ${-l * .8} 8 ${-l * .35} 0 0Z`, k, 1.5); line(c, `M0 -3Q-1 ${-l * .5} 2 ${-l + 6}`, '#a8527c', 1.1); c.restore(); }
      shape(c, 'M-27 -13Q0 -21 27 -13L28.4 -7Q0 -15 -28.4 -7Z', '#f8f1df', 1.4); line(c, 'M-27.4 -10Q0 -18 27.4 -10', '#c9321c', 2);
    }
    if (W.hat === 'band') { shape(c, 'M-27 -13Q0 -21 27 -13L28.4 -8Q0 -16 -28.4 -8Z', '#c9321c', 1.4); line(c, 'M-27 -10.4Q0 -18.4 27 -10.4', W.trim, 1.5); }
    if (W.hat === 'headset') { line(c, 'M-29 -4C-34 -38 34 -38 29 -4', INK, 5.4); line(c, 'M-29 -4C-34 -38 34 -38 29 -4', '#d9dfe0', 2.6); }
  }
  function over(c, W) { // worn on top
    if (W.hat === 'cap') { shape(c, 'M-15 -24L-11 -35Q0 -38 11 -35L15 -24Q0 -20.6 -15 -24Z', '#f8f1df', 1.6); line(c, 'M-14 -27Q0 -23.6 14 -27', W.trim, 2.4); }
    if (W.hat === 'headset') { for (const s of [-1, 1]) round(c, s * 30 - 4, -9, 8, 12, 3, '#333b44', 1.5); line(c, 'M-30 3Q-28 12 -14 11', INK, 3); oval(c, -13, 11, 2.8, 2.2, '#333b44', 1.2); }
    if (W.hat === 'monocle') { oval(c, 14, -15.4, 10.6, 10.6, null, 2.4, '#b98a2f'); line(c, 'M24 -12Q31 -2 27 12', '#b98a2f', 1.2); }
    if (W.hat === 'hard') { shape(c, 'M-23 -24C-23 -44 23 -44 23 -24Z', '#f0b93a', 1.7); shape(c, 'M-27 -25H27Q28.6 -21 26 -20.6H-26Q-28.6 -21 -27 -25Z', '#d99a22', 1.5); shape(c, 'M-4 -39.4Q0 -41 4 -39.4V-25H-4Z', '#ffd772', 1.2); }
    if (W.hat === 'visor') { shape(c, 'M-25 -25Q0 -34 25 -25L29 -17.6Q0 -27 -29 -17.6Z', '#4f9a63', 1.6); line(c, 'M-24 -25.4Q0 -34 24 -25.4', '#2f6b45', 2.4); }
  }
  // What he holds, hanging from his hand at (x, y).
  function prop(c, W, x, y, t, still, r) {
    if (!W.prop) return;
    if (W.prop === 'keys') return ring(c, x, y, t, still, r);
    const a = still ? 0 : Math.sin(t / 240) * .1; c.save(); c.translate(x, y); c.rotate(a); const z = r / 8.5; c.scale(z, z);
    if (W.prop === 'bag') { shape(c, 'M-7 5L-6 20H6L7 5L4.6 7L2.4 5L0 7L-2.4 5L-4.6 7Z', '#c99a5a', 1.5); line(c, 'M-3.4 6Q0 -3 3.4 6', INK, 1.4); shape(c, 'M4 9L17 6L20 11L17 16L4 14Z', '#ffd257', 1.3); text(c, 'x2', 13, 14, 7.6, '#1d1a14'); }
    else if (W.prop === 'clipboard') { shape(c, 'M-8 8V27Q-10 33 -5 33Q-1 33 -2 38Q-2 42 4 41L9 40Q6 36 8 32V8Z', '#f8f1df', 1.3); round(c, -10, 0, 20, 22, 2, '#a5683a', 1.5); round(c, -8, 3, 16, 19, 1, '#f8f1df', 1); round(c, -4, -2, 8, 4.6, 1, '#d9dfe0', 1.2); for (const k of [7, 10.6, 14.2, 25, 29]) line(c, `M-5 ${k}H5`, '#9a917c', 1.1); }
    else if (W.prop === 'fan') { // wide open, and it asks the question for her
      c.scale(1.12, 1.12); c.rotate(-.12); const R = 31, A = 1.12;
      for (let k = 0; k < 7; k++) { const p = -A + k * A * 2 / 7, q = p + A * 2 / 7, m = (p + q) / 2, at = (a, r) => `${Math.sin(a) * r} ${-Math.cos(a) * r}`; shape(c, `M0 2L${at(p, R)}Q${at(m, R + 6)} ${at(q, R)}Z`, k % 2 ? '#c9321c' : '#e2543a', 1.2); }
      for (let k = 0; k <= 7; k++) { const p = -A + k * A * 2 / 7; line(c, `M0 2L${Math.sin(p) * 13} ${-Math.cos(p) * 13}`, W.trim, 1.6); }
      text(c, 'ARE YOU', 0, -21.5, 8.2, '#fff6e2'); text(c, 'SURE?', 0, -12.5, 8.6, '#fff6e2'); oval(c, 0, 2, 2.6, 2.6, W.trim, 1.2);
    }
    else if (W.prop === 'phone') { round(c, -6.6, -2, 13.2, 23, 2.6, '#1d2226', 1.5); round(c, -4.8, .6, 9.6, 17, 1, '#c9e6e0', 0); text(c, '%', 0, 13, 11, '#c9321c'); }
    else if (W.prop === 'laptop') { round(c, -13, -4, 26, 18, 2, '#2f343b', 1.5); round(c, -11, -2, 22, 14, 1, '#ffe9a8', 0); c.lineJoin = 'round'; round(c, -7, 1, 14, 8.4, 1, '#f8f1df', 1.2); line(c, 'M-7 1.4L0 6L7 1.4', INK, 1.2); oval(c, 9.6, -2, 4.4, 4.4, '#c9321c', 1.2); text(c, '99', 9.6, 0, 5.6, '#fff6e2'); shape(c, 'M-15 14H15L18 18.4H-18Z', '#8d979c', 1.4); }
    else if (W.prop === 'plug') { line(c, 'M0 16Q-3 26 6 28T10 39', INK, 4.4); line(c, 'M0 16Q-3 26 6 28T10 39', '#4a4f55', 2.2); line(c, 'M-3.4 -7V0M3.4 -7V0', INK, 4); line(c, 'M-3.4 -6.4V0M3.4 -6.4V0', '#d9dfe0', 1.9); shape(c, 'M-8.4 -1H8.4V7Q7 14 0 16Q-7 14 -8.4 7Z', '#ff8a35', 1.5); }
    else { oval(c, 0, 0, 4.6, 4.2, '#c98a4a', 1.4); shape(c, 'M-2.2 3H2.2L3.4 11H-3.4Z', '#c98a4a', 1.3); round(c, -10, 11, 20, 6, 1.4, '#a5683a', 1.4); round(c, -9, 17, 18, 3, .6, '#c9321c', 1.1); }
    c.restore();
  }

  // Standing or hopping away. dir is the way he faces.
  function flee(c, t, dir = 1, still = false, o) {
    const W = costume(o), cloth = W.sleeve || W.body, h = still ? .5 : Math.abs(Math.sin(t / 105)), s = still ? .3 : Math.sin(t / 105);
    c.save(); c.scale(dir, 1); c.translate(0, -4 - h * 15); c.rotate(.1 + s * .05);
    limb(c, [[-14, -16], [-23, -8], [-27 - h * 5, -3]], 7, SKIN); foot(c, -28 - h * 5, -3, 1, .5);
    limb(c, [[13, -16], [21, -9], [20 + h * 6, 0]], 7, SKIN); shoe(c, 20 + h * 6, 1, 1, -.15 - h * .2, W);
    // coat tails lag behind him
    shape(c, `M-26 -38C-42 -34 -52 -30 -58 -20L-50 -21L-52 -13L-42 -17L-41 -9L-22 -14Z`, W.shade, 1.6);
    limb(c, [[-20, -57], [-37, -53], [-43, -40]], 9, cloth); prop(c, W, -43, -41, t * 1.6, still, 9); mitt(c, -43, -41, 3.1);
    body(c, W, -66, -13, BUILD);
    limb(c, [[20, -57], [38, -50], [45, -39]], 9, cloth); suitcase(c, 47, -37, s); mitt(c, 46, -39, 2.7);
    c.translate(3, -78); c.rotate(-.07); head(c, 'panic', t, still, W);
    c.restore();
  }
  function suitcase(c, x, y, s = 0) {
    c.save(); c.translate(x, y); c.rotate(-s * .14);
    line(c, 'M-6 2v-4h12v4', INK, 5); line(c, 'M-6 2v-4h12v4', '#c99a5a', 2.2);
    shape(c, 'M-10 2l-3 -9l7 2l3 -6l4 5l6 -4l1 10z', '#f5f0e2', 1.2); // shirts, badly packed
    round(c, -19, 2, 38, 26, 3, '#8f5729', 1.8); line(c, 'M-10 2v26M10 2v26', '#6b3d1a', 3); round(c, -4, 6, 8, 5, 1, '#e0b24a', 1.1);
    shape(c, 'M-17 18l9 -3l2 6l-9 3z', '#f7d154', 1); shape(c, 'M4 22l7 -2l1.4 4l-7 2z', '#f29aa8', 1); c.restore();
  }

  // Slumped in his armchair. Everything he does, he does from here.
  function lounge(c, look, t, o = {}) {
    const W = costume(o), cloth = W.sleeve || W.body, still = o.still, br = still ? 0 : Math.sin(t / 640) * .8, up = look === 'panic' ? -9 : look === 'worry' ? -3 : 0;
    // wing chair
    shape(c, 'M-44 0V-34C-50 -40 -52 -50 -46 -56C-46 -88 -34 -100 0 -100S46 -88 46 -56C52 -50 50 -40 44 -34V0Z', '#2f6b66', 1.9);
    shape(c, 'M-37 -40C-41 -82 -30 -93 0 -93S41 -82 37 -40Z', '#3d837d', 1.2);
    for (const [x, y] of [[-20, -80], [0, -84], [20, -80]]) oval(c, x, y, 1.6, 1.6, '#1f4d49', 0);
    line(c, 'M-34 0v7M34 0v7', INK, 7); line(c, 'M-34 0v6M34 0v6', '#e0b24a', 4);
    if (o.empty) { shape(c, 'M-37 -22C-20 -27 20 -27 37 -22V-6H-37Z', '#3d837d', 1.4); for (const s of [-1, 1]) shape(c, `M${s * 36} 0V-32C${s * 34} -42 ${s * 52} -43 ${s * 52} -31L${s * 49} 0Z`, '#28605b', 1.8); return; }
    c.save(); c.translate(0, up);
    limb(c, [[-14, -14], [-20, -10], [-25, -2 - up]], 8, SKIN); limb(c, [[14, -14], [20, -10], [25, -2 - up]], 8, SKIN);
    body(c, W, -44 - br, -9, { w: 25, belly: 35 });
    c.restore();
    for (const s of [-1, 1]) shape(c, `M${s * 36} 0V-32C${s * 34} -42 ${s * 52} -43 ${s * 52} -31L${s * 49} 0Z`, '#28605b', 1.8);
    shoe(c, -27, 0, -1, 0, W); shoe(c, 27, 0, 1, 0, W);
    c.save(); c.translate(0, up);
    if (look === 'panic') { c.save(); c.translate(0, -58 - br); head(c, look, t, still, W); c.restore(); for (const s of [-1, 1]) { limb(c, [[s * 22, -40], [s * 40, -44], [s * 31, -58]], 8.5, cloth); mitt(c, s * 30, -60, -s * .5); } }
    else {
      limb(c, [[22, -40], [36, -44], [43, -40 - up]], 8.5, cloth); mitt(c, 45, -39 - up, 1.7);
      if (look === 'yawn') limb(c, [[-22, -40], [-42, -44], [-28, -56]], 8.5, cloth); else limb(c, [[-22, -40], [-36, -44], [-44, -40 - up]], 8.5, cloth);
      c.save(); c.translate(0, -58 - br + (look === 'yawn' ? -3 : 0)); if (look === 'yawn') c.rotate(-.1); else if (look === 'smug') c.rotate(.045); head(c, look, t, still, W); c.restore();
      if (look === 'yawn') mitt(c, -27, -58, .5); else { prop(c, W, -48, -39 - up, t, still, 8); mitt(c, -46, -39 - up, -2); }
    }
    c.restore();
  }
  FA.croak = { WEAR, head, flee, lounge, suitcase, SKIN };
})(window.FA);
