// The six neighbors. Everyone is drawn around (0,0) at their feet, about 58 units tall when standing.
// n is how many bills are on them: 3 flattened, 2 buckling, 1 holding on, 0 free.
(function (FA) {
  const { INK, shape, line, oval, limb, mix, spark } = FA.kit;

  /* ---- faces ---- */
  // mood: tired, fed, worried, dizzy, cheer, awe, shut
  function eye(c, x, y, r, mood, lid, side, t) {
    if (mood === 'dizzy') {
      oval(c, x, y, r * 1.2, r * 1.2, '#fbf6e6', 1);
      c.strokeStyle = INK; c.lineWidth = r * .3; c.beginPath();
      for (let a = 0; a < 11; a += .5) { const q = a / 11 * r * .98, g = a * side + (t || 0) / 260; const px = x + Math.cos(g) * q, py = y + Math.sin(g) * q; a ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke(); return;
    }
    if (mood === 'shut') { line(c, `M${x - r} ${y}q${r} ${r * .8} ${r * 2} 0`, INK, 1.2); return; }
    const big = mood === 'awe' ? 1.2 : mood === 'worried' ? 1.12 : mood === 'cheer' ? 1.1 : 1;
    oval(c, x, y, r * big, r * big, '#fbf6e6', 1);
    const px = mood === 'worried' || mood === 'awe' ? 0 : mood === 'fed' ? -side * r * .12 : 0, py = mood === 'awe' ? -r * .32 : mood === 'fed' ? r * .1 : mood === 'worried' ? -r * .25 : 0;
    oval(c, x + px, y + py, r * .46, r * .46, INK, 0);
    // The heavy lid is what makes them grown-ups.
    const drop = { tired: .1, fed: .12, worried: .72, cheer: .95, awe: 1 }[mood];
    c.save(); c.beginPath(); c.ellipse(x, y, r * big + .4, r * big + .4, 0, 0, 7); c.clip();
    c.fillStyle = lid; c.fillRect(x - r * 1.4, y - r * 1.5, r * 2.8, r * (1.5 - drop)); c.restore();
    if (drop < .9) c.strokeStyle = INK; else c.strokeStyle = 'rgba(0,0,0,0)'; c.lineWidth = 1; c.beginPath(); const h = y - drop * r, half = Math.sqrt(Math.max(0, (r * big) ** 2 - (drop * r) ** 2)); c.moveTo(x - half, h); c.lineTo(x + half, h); c.stroke();
    if (mood !== 'cheer' && mood !== 'awe') { c.strokeStyle = INK; c.lineWidth = .8; c.beginPath(); c.arc(x, y + r * .35, r * 1.15, .5, Math.PI - .5); c.globalAlpha *= .6; c.stroke(); c.globalAlpha /= .6; }
  }
  function brows(c, x, y, w, mood, col = INK) {
    const d = { tired: 0, fed: 1.6, worried: -2.2, cheer: -.4, awe: -.6, dizzy: -1.4, shut: 0 }[mood], up = mood === 'awe' ? -2.6 : mood === 'cheer' ? -1.8 : mood === 'worried' ? -1.2 : 0;
    for (const s of [-1, 1]) line(c, `M${x + s * (w + 2.6)} ${y + up - d * .5}L${x + s * (w - 2.8)} ${y + up + d}`, col, 1.7);
  }
  function mouth(c, x, y, w, mood, fill = '#6d1f22') {
    if (mood === 'cheer') shape(c, `M${x - w} ${y - 1}q${w} 1.6 ${w * 2} 0q${-w * .2} ${w * 1.35} ${-w} ${w * 1.35}t${-w} ${-w * 1.35}z`, fill, 1.2);
    else if (mood === 'awe') oval(c, x, y + 1, w * .42, w * .55, fill, 1.2);
    else if (mood === 'worried') line(c, `M${x - w} ${y + 1}q${w * .5} -2.4 ${w} 0t${w} -.4`, INK, 1.3);
    else if (mood === 'dizzy') line(c, `M${x - w} ${y}q${w * .33} 2 ${w * .66} 0t${w * .66} 0t${w * .66} 0`, INK, 1.2);
    else if (mood === 'fed') line(c, `M${x - w} ${y + 1}L${x + w} ${y - .6}`, INK, 1.4);
    else line(c, `M${x - w * .8} ${y + .8}q${w * .8} -1.3 ${w * 1.6} 0`, INK, 1.3);
  }

  /* ---- the cast ---- */
  // head(c, mood, t) is drawn around the middle of the head.
  const CAST = {
    tortoise: {
      name: 'Nell', skin: '#cbb581', sleeve: '#a8617a', torso: '#a8617a', leg: '#cbb581', shoe: '#8f7a4e', w: 11, hip: 13, arm: 5.5,
      back(c, h) { // the shell rises behind both shoulders, so she is a dome from any distance
        shape(c, `M-23 ${-6}C-27 ${-h * .55} -22 ${-h - 3} 0 ${-h - 4}C22 ${-h - 3} 27 ${-h * .55} 23 -6Q0 1 -23 -6Z`, '#8a5f33', 1.6);
        shape(c, `M-18.5 ${-9}C-21 ${-h * .55} -17 ${-h} 0 ${-h - .5}C17 ${-h} 21 ${-h * .55} 18.5 -9Z`, '#b5833f', 0);
        line(c, `M-19 ${-h * .62}l-4.5 -2M19 ${-h * .62}l4.5 -2M-14 ${-h * .95}l-3 -4M14 ${-h * .95}l3 -4M-19.5 ${-h * .3}l-4 1M19.5 ${-h * .3}l4 1`, '#6b4524', 1.4);
      },
      cloth(c, a, b) { line(c, `M0 ${a + 2}V${b - 1}`, '#74405a', 1.2); for (const q of [.35, .65]) oval(c, 2.4, a + (b - a) * q, .9, .9, '#f1dfae', 0); shape(c, `M-9 ${a + .5}Q0 ${a + 7} 9 ${a + .5}L7 ${a - 1}H-7Z`, '#e8d9b6', 1); },
      neck: 1,
      head(c, m, t) {
        shape(c, 'M-9.5 -2C-10 -11 10 -11 9.5 -2C10 4 6 8.5 0 8.5S-10 4 -9.5 -2Z', '#cbb581');
        shape(c, 'M-10 -3C-11.5 -14 11.5 -14 10 -3C5 -8.4 -5 -8.4 -10 -3Z', '#d9674d', 1.4); // headscarf
        for (const [x, y] of [[-5, -8.2], [0, -9.6], [5, -8.2]]) oval(c, x, y, .9, .9, '#f6e3b8', 0);
        shape(c, 'M8.6 -4.4l5 -1.6l-1 4.2z', '#d9674d', 1.1);
        eye(c, -4, -.6, 3.1, m, '#a8925f', -1, t); eye(c, 4, -.6, 3.1, m, '#a8925f', 1, t);
        if (m !== 'dizzy') { oval(c, -4, -.4, 4.1, 3.9, null, 1.1, '#4a3a22'); oval(c, 4, -.4, 4.1, 3.9, null, 1.1, '#4a3a22'); }
        mouth(c, 0, 5.2, 3.6, m); line(c, 'M-1 3.2v.1M1 3.2v.1', INK, 1);
      }
    },
    badger: {
      name: 'Gus', skin: '#4a4d50', sleeve: '#e9e4d6', torso: '#e9e4d6', leg: '#3c4756', shoe: '#2b2a28', w: 14, hip: 15.5, arm: 6.5,
      cloth(c, a, b) { shape(c, `M-8.5 ${a + 1}L-7 ${a + 6}H7L8.5 ${a + 1}M-12.4 ${b + 3}L-10.6 ${a + 6}H10.6L12.4 ${b + 3}Z`, '#f8f4ea', 1.2); line(c, `M-5 ${a + 11}h10`, '#c9bfa8', 1.2); for (const [x, y] of [[-6, 9], [5, 13], [7, 8]]) oval(c, x, a + y, 1.3, .9, '#d8cdb5', 0); },
      head(c, m, t) {
        for (const s of [-1, 1]) { oval(c, s * 9.6, -5.6, 3.2, 3.2, '#3a3d40'); oval(c, s * 9.6, -5.4, 1.4, 1.4, '#d9cfc0', 0); }
        shape(c, 'M-11 -2C-11.5 -10.5 11.5 -10.5 11 -2C11 3.5 6 9.5 0 9.5S-11 3.5 -11 -2Z', '#f4f0e6');
        shape(c, 'M-9.6 -6.2C-6.8 -9 -3.4 -9.2 -2.4 -8.6C-2.4 -3 -2.6 3 -5 6.4C-8.8 4 -11 1 -11 -2C-11 -3.8 -10.6 -5 -9.6 -6.2Z', '#2c2f32', 0);
        shape(c, 'M9.6 -6.2C6.8 -9 3.4 -9.2 2.4 -8.6C2.4 -3 2.6 3 5 6.4C8.8 4 11 1 11 -2C11 -3.8 10.6 -5 9.6 -6.2Z', '#2c2f32', 0);
        shape(c, 'M-10.4 -7C-10 -8.4 10 -8.4 10.4 -7L11.4 -13.4C8 -16.6 -8 -16.6 -11.4 -13.4Z', '#fbf8f0', 1.4); // baker's cap
        line(c, 'M-6 -13.2v4M0 -13.8v4.4M6 -13.2v4', '#cfc5b0', 1);
        eye(c, -5.4, -1.4, 2.8, m, '#4a4d50', -1, t); eye(c, 5.4, -1.4, 2.8, m, '#4a4d50', 1, t);
        oval(c, 0, 4.2, 2.9, 2.1, '#1d1c1b', 0); mouth(c, 0, 7, 3, m);
      }
    },
    owl: {
      name: 'Ines', skin: '#8b6a4c', sleeve: '#3d8f8c', torso: '#3d8f8c', leg: '#3d8f8c', shoe: '#e3a63c', w: 14, hip: 13.5, arm: 7, wing: 1,
      cloth(c, a, b) { line(c, `M-4 ${a}L0 ${a + 6}L4 ${a}`, '#25605e', 1.5); shape(c, `M4 ${a + 8}h6v5h-6z`, '#f4efe0', 1); line(c, `M5.4 ${a + 10.4}h3`, '#c9321c', 1); line(c, `M-13 ${b}Q0 ${b + 3} 13 ${b}`, '#25605e', 1.2); },
      head(c, m, t) {
        shape(c, 'M-12.5 -13C-10.4 -10.6 -7 -9.8 0 -9.8S10.4 -10.6 12.5 -13C12.9 -8 13.2 -4 13 0C12.6 6.6 6.4 10 0 10S-12.6 6.6 -13 0C-13.2 -4 -12.9 -8 -12.5 -13Z', '#8b6a4c');
        shape(c, 'M0 -5.6C-3 -8.8 -11 -7.4 -11 .4C-11 6.6 -4.2 7.6 0 4.2C4.2 7.6 11 6.6 11 .4C11 -7.4 3 -8.8 0 -5.6Z', '#ead8b8', 1);
        eye(c, -5.3, -.4, 4.1, m, '#a8835f', -1, t); eye(c, 5.3, -.4, 4.1, m, '#a8835f', 1, t);
        if (m === 'cheer') shape(c, 'M-2.4 1.6H2.4L0 4.4Z M-2 5L0 9.4L2 5Z', '#e3a63c', 1.1); else shape(c, 'M-2.5 1.6Q0 .4 2.5 1.6L0 7Z', '#e3a63c', 1.1);
        brows(c, 0, -5.6, 5.2, m, '#5e452e');
      }
    },
    mouse: {
      name: 'Theo', skin: '#b9a99a', sleeve: '#4d78b8', torso: '#4d78b8', leg: '#50565e', shoe: '#e9e2d2', w: 9.5, hip: 9.5, arm: 5,
      back(c, h) { line(c, `M7 -12C20 -10 17 -2 27 -5`, INK, 4); line(c, `M7 -12C20 -10 17 -2 27 -5`, '#c89a90', 1.8); shape(c, `M-13.5 ${-h * .86}Q0 ${-h - 1} 13.5 ${-h * .86}V-15Q0 -11 -13.5 -15Z`, '#c4752f', 1.5); },
      cloth(c, a, b) { shape(c, `M-7.5 ${a}Q0 ${a + 7} 7.5 ${a}L5.5 ${a - 2.4}H-5.5Z`, '#3a5f98', 1.1); line(c, `M-2 ${a + 4}v5M2 ${a + 4}v4`, '#efe8d6', 1.1); line(c, `M-5.4 ${b - 4}h10.8`, '#34558a', 1.2); line(c, `M-8 ${a + 1}V${b - 3}M8 ${a + 1}V${b - 3}`, '#8c4f1c', 1.8); },
      head(c, m, t) {
        for (const s of [-1, 1]) { oval(c, s * 10.6, -8, 7.6, 7.8, '#b9a99a'); oval(c, s * 10.8, -7.6, 4.7, 5, '#d9a79c', 0); }
        shape(c, 'M-9 -3C-8.6 -11 8.6 -11 9 -3C9 2.6 4.4 9.6 0 9.6S-9 2.6 -9 -3Z', '#b9a99a');
        shape(c, 'M-4.6 -8.6Q-5 -13 -1 -12.4Q1 -15 3 -12Q6 -11.6 4.8 -8.4Q0 -10.6 -4.6 -8.6Z', '#6f5f51', 1.1);
        eye(c, -3.9, -2.2, 2.9, m, '#9a8979', -1, t); eye(c, 3.9, -2.2, 2.9, m, '#9a8979', 1, t);
        brows(c, 0, -6.6, 3.9, m, '#6f5f51');
        oval(c, 0, 4.2, 2.3, 1.8, '#c9636a', 1); line(c, 'M-4 4.8l-8 -1.2M-4 6l-7.4 1.4M4 4.8l8 -1.2M4 6l7.4 1.4', '#4b423a', .8); mouth(c, 0, 7.2, 2.3, m);
      }
    },
    donkey: {
      name: 'Marlow', skin: '#8f8a92', sleeve: '#dfe6e4', torso: '#2f4668', leg: '#35383f', shoe: '#221f1e', w: 11.5, hip: 11.5, arm: 5.8, hoof: 1, up: 2,
      cloth(c, a, b) { shape(c, `M-4.6 ${a - 1}H4.6L0 ${a + 10}Z`, '#e9efec', 1); shape(c, `M-1.6 ${a}h3.2l1 7l-2.6 3l-2.6 -3z`, '#c98a2c', 1); line(c, `M0 ${a + 11}V${b}`, '#1f3048', 1.2); shape(c, `M4.6 ${a + 8}h4.4v2.6h-4.4z`, '#e0b24a', .8); },
      head(c, m, t) {
        shape(c, 'M-5.4 -8C-11 -12 -14.4 -20 -12.4 -25C-7.4 -23.4 -3.4 -16 -2.4 -9Z', '#8f8a92'); shape(c, 'M5.4 -8C10 -13 11.4 -21 15.6 -23.4C17 -17.6 11.6 -10 7.4 -6Z', '#8f8a92');
        shape(c, 'M-6.4 -11C-9.6 -14 -11.6 -19 -11 -22C-8 -20.4 -5.6 -15.4 -5 -11Z', '#c9a3a0', 0);
        shape(c, 'M-7.6 -5C-8 -11.4 8 -11.4 7.6 -5C7.4 -1 6 1 6.4 4C8.4 6 7.6 11.6 0 11.6S-8.4 6 -6.4 4C-6 1 -7.4 -1 -7.6 -5Z', '#8f8a92');
        shape(c, 'M-6.4 4.4C-4 2 4 2 6.4 4.4C8.4 6.6 7 11.6 0 11.6S-8.4 6.6 -6.4 4.4Z', '#d9d2cf', 1.1);
        shape(c, 'M-8.4 -8.4C-9 -13.6 9 -13.6 8.4 -8.4C4 -6.8 -4 -6.8 -8.4 -8.4Z', '#2f4668', 1.4); shape(c, 'M-8.8 -7.8C-4 -5.4 4 -5.4 8.8 -7.8C6 -4 -6 -4 -8.8 -7.8Z', '#1b2536', 1); // driver's cap
        eye(c, -4.2, -1.6, 2.7, m, '#746f78', -1, t); eye(c, 4.2, -1.6, 2.7, m, '#746f78', 1, t);
        line(c, 'M-2.6 5.8v.8M2.6 5.8v.8', INK, 1.5); mouth(c, 0, 8.6, 3.2, m);
      }
    },
    hen: {
      name: 'Pia', skin: '#efe1c8', sleeve: '#efe1c8', torso: '#efe1c8', leg: '#e0a036', shoe: '#e0a036', w: 11, hip: 16.5, arm: 7, wing: 1, thin: 1,
      back(c, h) { shape(c, `M10 -16C22 -18 27 ${-h * .62} 25.5 ${-h * .86}C21 ${-h * .8} 20 ${-h * .74} 19.4 ${-h * .7}C18.4 ${-h * .84} 16.4 ${-h * .88} 13.4 ${-h * .9}C12.4 ${-h * .7} 10 ${-h * .6} 8 ${-h * .55}Z`, '#b5623a', 1.5); },
      cloth(c, a, b) { shape(c, `M-9 ${a + 8}Q0 ${a + 5} 9 ${a + 8}L13.4 ${b + 3}Q0 ${b + 8} -13.4 ${b + 3}Z`, '#d99a2b', 1.2); line(c, `M-7 ${a + 1}L-2 ${a + 12}M6 ${a + 1}L3.4 ${a + 14}`, '#3f7fd0', 1.2); shape(c, `M-5 ${a + 11}h5.4v4.4h-5.4z`, '#f7f3e6', .9); shape(c, `M1.6 ${a + 13}h5.4v4.4h-5.4z`, '#f7f3e6', .9); },
      head(c, m, t) {
        shape(c, 'M-5.6 -7C-9 -10.4 -6.4 -15 -3.4 -12.4C-3 -17.4 2.4 -17.4 2.6 -12.8C5.6 -15.8 9 -11 5.8 -7Z', '#c9321c', 1.4);
        shape(c, 'M-9 -1C-9 -10.6 9 -10.6 9 -1C9 5 5 9.4 0 9.4S-9 5 -9 -1Z', '#f6ead3');
        eye(c, -4.4, -2, 2.9, m, '#d6c19c', -1, t); eye(c, 4.4, -2, 2.9, m, '#d6c19c', 1, t);
        brows(c, 0, -6.6, 4.2, m, '#a08058');
        if (m === 'cheer') { shape(c, 'M-4 1.8Q0 -.6 4 1.8L0 4Z', '#e8a53a', 1.1); shape(c, 'M-3 4.4L0 9L3 4.4L0 5.6Z', '#e8a53a', 1.1); } else shape(c, 'M-4 2.2Q0 -.6 4 2.2L0 6.6Z', '#e8a53a', 1.1);
        shape(c, 'M-2 6.4q-1.6 4 0 5q1.4 .2 2 -2q.6 2.2 2 2q1.6 -1 0 -5z', '#c9321c', 1);
      }
    }
  };
  const KINDS = Object.keys(CAST);
  // The hero of the opening and the title screen. Not one of the neighbors, so it is added after KINDS is made.
  CAST.eagle = {
    name: 'Eagle', skin: '#6b4a33', sleeve: '#6b4a33', torso: '#6b4a33', leg: '#5a3d2a', shoe: '#eeb02f', w: 17, hip: 11.5, arm: 8, wing: 1,
    back(c, h, n, pose) { // folded wings behind the shoulders, wide when standing proud
      const p = pose === 'proud' ? 1 : 0, x = 21 + p * 7, y = h + 1 + p * 7;
      for (const s of [-1, 1]) {
        shape(c, `M${s * 6} ${-h + 2}C${s * 13} ${-y - 3} ${s * x} ${-y - 2} ${s * (x + 1)} ${-h * .72}L${s * (x + 1.6)} ${-h * .3}L${s * (x - 3)} ${-h * .4}L${s * (x - 4)} ${-h * .13}L${s * (x - 8)} ${-h * .3}L${s * (x - 11)} ${-h * .08}L${s * 6} ${-h * .3}Z`, '#4a3222', 1.6);
        line(c, `M${s * (x - 3)} ${-h * .8}V${-h * .52}M${s * (x - 8)} ${-h * .84}V${-h * .46}`, '#2f1f15', 1.2);
      }
      shape(c, 'M-7 -17L-8.4 -5L-3.4 -7.4L0 -4L3.4 -7.4L8.4 -5L7 -17Z', '#f6f0e0', 1.4); // tail
    },
    cloth(c, a, b) { // a denim work vest, open over the chest feathers, and a neckerchief
      for (const s of [-1, 1]) shape(c, `M${s * 15.4} ${a + .8}L${s * 5} ${a - .6}L${s * 4.6} ${b + 2.6}L${s * 11.6} ${b + 1}C${s * 12} ${b - 6} ${s * 17.6} ${a + 6} ${s * 15.4} ${a + .8}Z`, '#3d6496', 1.2);
      line(c, `M-2.4 ${a + 9}l2.4 2l2.4 -2M-2.4 ${a + 14}l2.4 2l2.4 -2`, '#4a3222', 1.2); line(c, `M8 ${a + 8}h4.6M-8 ${a + 8}h-4.6`, '#274468', 1.3);
      shape(c, `M-9.4 ${a - 1.4}Q0 ${a + 3} 9.4 ${a - 1.4}L6 ${a + 3.4}L0 ${a + 8.6}L-6 ${a + 3.4}Z`, '#d9542f', 1.2);
    },
    head(c, m, t) {
      shape(c, 'M-11.6 8.6L-12.6 2.6C-13 -8 -7.6 -13.6 0 -13.6S13 -8 12.6 2.6L11.6 8.6L8.4 6.8L6.4 10.6L3.2 8.4L0 11.4L-3.2 8.4L-6.4 10.6L-8.4 6.8Z', '#fbf7ec', 1.5);
      line(c, 'M-3 -13.4l-1.6 -2.8M.6 -13.6l.4 -3.4M4 -13l2.2 -2.4', INK, 1.5);
      eye(c, -5.6, -2.4, 3.2, m, '#e2d8c0', -1, t); eye(c, 5.6, -2.4, 3.2, m, '#e2d8c0', 1, t);
      const up = m === 'worried' || m === 'dizzy'; // the brow: level and stern, until the bills land
      for (const s of [-1, 1]) line(c, up ? `M${s * 10.4} -4.8L${s * 2.8} -8.4` : m === 'cheer' ? `M${s * 10.6} -9L${s * 2.6} -6.4` : `M${s * 10.6} -7.6L${s * 2.4} -4.2`, INK, 2.3);
      if (m === 'cheer') { shape(c, 'M-3 4.6L0 9.8L3 4.6Z', '#6d1f22', 1.1); shape(c, 'M-5 -.6Q0 -4 5 -.6C5.4 3.4 2.4 3.6 1.6 6.6Q-.4 6.4 -1 4.6Q-5 4 -5 -.6Z', '#f2b32f', 1.3); }
      else shape(c, 'M-5 -.6Q0 -4 5 -.6C5.6 4 2.6 5 1.4 9.4Q-1 8.6 -1.4 5.4Q-5.2 4.2 -5 -.6Z', '#f2b32f', 1.3);
      line(c, 'M-2.6 .8v.1M2.6 .8v.1', '#7a4c10', 1.2);
    }
  };
  // One name for each home on the street, row by row. The mansion's own spot goes unused that day.
  const NAMES = ['Nell', 'Gus', 'Ines', 'Theo', 'Moe', 'Ada', 'Otto', 'Pip', 'Dot', 'Abe', 'Fern', 'Kit', 'Rosa', 'Ned', 'Bea', 'Olga', 'Hank', 'Tess', 'Ivy', 'Walt', 'Zoe', 'Finn', 'Peg', 'Sid', 'Lou'];
  const MOOD = ['cheer', 'fed', 'worried', 'dizzy'];

  function hand(c, k, x, y) {
    if (k.hoof) return shape(c, `M${x - 3.4} ${y - 3}h6.8l.6 6h-8z`, '#4b464c', 1.3);
    if (k.wing) return;
    oval(c, x, y, 3.6, 3.4, k.skin, 1.4);
  }
  function arm(c, k, pts) {
    if (k.wing) { // wings taper to feather tips
      const [a, b, d] = pts, s = Math.sign(d[0] - a[0]) || 1;
      limb(c, pts, k.arm, k.kindWing || k.skin);
      shape(c, `M${d[0] - 4} ${d[1] + 1}l${s * 1.4 - 1} -6l3 3l2 -4.6l2 4.6l3 -2.4l-.6 6z`, k.skin, 1.3);
      if (k.sleeve !== k.skin) limb(c, [a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3]], k.arm + 1, k.sleeve);
      return;
    }
    limb(c, pts, k.arm, k.sleeve); hand(c, k, d2(pts)[0], d2(pts)[1]);
  }
  const d2 = p => p[p.length - 1];
  function leg(c, k, pts) {
    limb(c, pts, k.thin ? 2.4 : 5.6, k.leg); const [x, y] = d2(pts), s = x < 0 ? -1 : 1;
    if (k.thin || k.wing) line(c, `M${x} ${y}l${s * 5.6} .6M${x} ${y}l${s * 1.6} 2M${x} ${y}l${-s * 3.6} .8`, INK, 3.6), line(c, `M${x} ${y}l${s * 5.6} .6M${x} ${y}l${s * 1.6} 2M${x} ${y}l${-s * 3.6} .8`, k.shoe, 1.8);
    else shape(c, `M${x - 3.4 + s} ${y - 3.4}h5l${s > 0 ? 4 : 1.4} 5.4h${-10.8}l${s > 0 ? 1 : -1.6} -3z`, k.shoe, 1.3);
  }

  /* n: bills left. o: {t, mood, pose:'run'|'match'|'calm', still, spark, squash} */
  function resident(c, kind, n, o = {}) {
    const k = CAST[kind], t = o.still ? 0 : (o.t || 0), pose = o.pose, m = o.mood || MOOD[n];
    c.save();
    if (n === 3) flat(c, k, m, t);
    else {
      let hip = -17, sh = -36, hy = -45, feet = [[-6.5, -1], [6.5, -1]], knee = [[-7, -9], [7, -9]], hands, elbows, hx = 0, sq = 1;
      if (n === 2) { // knees out, shoulders by the ears, everything shaking
        const j = o.still ? 0 : Math.sin(t / 27) * .8; hip = -11; sh = -22; hy = -25; hx = j * .5; sq = .86;
        feet = [[-11, -1], [11, -1]]; knee = [[-20, -11], [20, -11]]; hands = [[-25 + j, -37], [25 + j, -37]]; elbows = [[-31 + j, -24], [31 + j, -24]];
      } else if (n === 1) { hands = [[-22, -54], [22, -54]]; elbows = [[-25, -38], [25, -38]]; hy = -43; }
      else if (pose === 'run') {
        const a = o.still ? .8 : Math.sin(t / 42), q = Math.abs(Math.cos(t / 42)); c.translate(0, -3 - q * 4); c.rotate(.2);
        feet = [[-4 - a * 13, -3 - Math.max(0, a) * 7], [4 + a * 13, -3 - Math.max(0, -a) * 7]]; knee = [[-1 - a * 5, -11], [3 + a * 6, -12]]; hands = [[-15, -25 + a * 3], [21, -43]]; elbows = [[-15, -33], [16, -30]]; hx = 3;
      } else if (pose === 'proud') { hands = [[-12, -19], [12, -19]]; elbows = [[-26, -26], [26, -26]]; hy = -47; }
      else if (pose === 'calm') { hands = [[-12, -17], [12, -17]]; elbows = [[-15, -27], [15, -27]]; }
      else if (pose === 'torch') { const r = o.rise === undefined ? 1 : o.rise, m = (a, b) => a + (b - a) * r; hands = [[m(-22, -13), m(-54, -19)], [m(22, 18), -54]]; elbows = [[m(-25, -17), m(-38, -28)], [m(25, 23), -39]]; hy = m(-43, -46); }
      else if (pose === 'match') { hands = [[-11, -30], [13, -40]]; elbows = [[-16, -22], [18, -28]]; }
      else { const a = o.still ? .6 : Math.sin(t / 150 + (o.seed || 0)), q = o.still ? 0 : Math.abs(Math.sin(t / 150 + (o.seed || 0))) * 5; c.translate(0, -q); feet = [[-7.5, -1 + q * .3], [7.5, -1 + q * .3]]; knee = [[-9, -9], [9, -9]]; hands = [[-22 - a * 2, -55 + a * 2], [20, -55 - a * 2]]; elbows = [[-23, -38], [22, -39]]; }
      hy -= n === 0 ? k.up || 0 : 0; if (k.up && n) hy += n === 2 ? 2.5 : 3.5;
      if (k.back) k.back(c, -sh + (kind === 'tortoise' && n === 2 ? 3 : 0), n, pose);
      if (kind === 'owl') shape(c, `M-6 ${hip}L-8 ${hip + 13}Q0 ${hip + 9} 8 ${hip + 13}L6 ${hip}Z`, '#6b4f38', 1.4);
      feet.forEach((f, i) => leg(c, k, [[(i ? 1 : -1) * 5, hip], knee[i], f]));
      const backArm = pose === 'run';
      if (backArm) arm(c, k, [[-k.w + 3, sh + 4], elbows[0], hands[0]]);
      // body
      const w = k.w, b = k.hip * (n === 2 ? 1.16 : 1);
      shape(c, `M${-w + 2} ${sh}Q0 ${sh - 3} ${w - 2} ${sh}C${w + 1.5} ${sh + 3} ${b + .5} ${hip - 6} ${b} ${hip + 1}Q0 ${hip + 6} ${-b} ${hip + 1}C${-b - .5} ${hip - 6} ${-w - 1.5} ${sh + 3} ${-w + 2} ${sh}Z`, k.torso, 1.5);
      k.cloth(c, sh, hip);
      if (k.neck && n !== 2) { limb(c, [[0, sh + 2], [0, hy + 6]], 6.5, k.skin); }
      const front = () => { if (!backArm && pose !== 'holdless') arm(c, k, [[-k.w + 2.5, sh + 4], elbows[0], hands[0]]); };
      // With one bill the arms go up in front of the ears; otherwise the head is in front.
      if (n !== 0) front();
      if (n !== 0 || pose === 'calm' || pose === 'proud') arm(c, k, [[k.w - 2.5, sh + 4], elbows[1], hands[1]]);
      c.save(); c.translate(hx, hy); if (sq !== 1) c.scale(1.1, sq); if (pose === 'run') c.rotate(-.12); k.head(c, m, t); c.restore();
      if (n === 0) front();
      if (n === 0 && pose !== 'calm' && pose !== 'proud') {
        if (pose === 'torch') { const [x, y] = hands[1]; limb(c, [[x - .6, y + 9], [x, y - 12]], 3, '#8f5f34'); shape(c, `M${x - 3.6} ${y - 17}h7.2l-1.4 9h-4.4z`, '#e9ddbd', 1.2); }
        else if (o.spark !== false) { const [x, y] = hands[1]; spark(c, x, y + 2, pose === 'match' ? 13 : 12, pose === 'run' ? .5 : .12, t + (o.seed || 0) * 100, { hold: true, w: 2, still: o.still, lit: o.lit !== false }); }
        arm(c, k, [[k.w - 2.5, sh + 4], elbows[1], hands[1]]);
      }
      if (n === 2) { shape(c, 'M-17 -33q-3.4 4.6 0 5.4q3.4 -.8 0 -5.4z', '#9fdcec', .9); shape(c, 'M17.4 -30q-2.8 4 0 4.6q2.8 -.6 0 -4.6z', '#9fdcec', .9); }
    }
    c.restore();
  }
  // Three bills: nothing left but a head and whatever sticks out.
  function flat(c, k, m, t) {
    if (k === CAST.mouse) { line(c, 'M26 -7C36 -9 34 -1 44 -4', INK, 4); line(c, 'M26 -7C36 -9 34 -1 44 -4', '#c89a90', 1.8); }
    if (k === CAST.hen) shape(c, 'M26 -7C36 -7 43 -13 43 -20C39 -19 38 -17 36 -17C35 -20 32 -20 30 -20Z', '#b5623a', 1.4);
    if (k === CAST.tortoise) shape(c, 'M-37 -4C-38 -14 -24 -22 0 -22S38 -14 37 -4Q0 2 -37 -4Z', '#b5833f', 1.5), line(c, 'M-26 -18l3 6M26 -18l-3 6M-33 -9l6 2M33 -9l-6 2', '#6b4524', 1.4);
    else shape(c, 'M-33 -4C-35 -14 -26 -21 0 -21S35 -14 33 -4Q0 1 -33 -4Z', k.torso, 1.5);
    for (const s of [-1, 1]) { // paws, wings or hooves
      if (k.wing) shape(c, `M${s * 22} -10l${s * 14} 2l${-s * 3} 3l${s * 6} 1.4l${-s * 5} 2.4l${s * 3} 2.6l${-s * 14} -1z`, k.skin, 1.4);
      else { limb(c, [[s * 21, -8], [s * 28, -7], [s * 33, -2.4]], k.arm, k.sleeve); if (k.hoof) shape(c, `M${s * 30} -6h${s * 7}l${s * 1} 7h${-s * 9}z`, '#4b464c', 1.4); else { oval(c, s * 35, -2, 5, 3.4, k.skin, 1.4); line(c, `M${s * 36} -2.6l${s * 2.4} .4M${s * 35.4} -.4l${s * 2.4} .4`, INK, .9); } }
    }
    c.save(); c.translate(0, -8.4); c.scale(1.32, .92);
    if (k === CAST.donkey) { c.save(); c.translate(0, 0); shape(c, 'M-6 -7C-13 -11 -22 -9 -25 -4C-19 -1 -11 -1 -6 -3Z', '#8f8a92'); shape(c, 'M6 -7C13 -11 22 -9 25 -4C19 -1 11 -1 6 -3Z', '#8f8a92'); c.beginPath(); c.rect(-16, -14, 32, 30); c.clip(); k.head(c, m, t); c.restore(); }
    else { c.beginPath(); c.rect(-30, -13.5, 60, 40); c.clip(); k.head(c, m, t); }
    c.restore();
  }
  // Just the head and a raised spark, seen from the street: used for the crowd.
  function face(c, kind, mood, o = {}) { c.save(); CAST[kind].head(c, mood, o.still ? 0 : o.t || 0); c.restore(); }
  FA.folk = { CAST, KINDS, NAMES, MOOD, resident, face };
})(window.FA);
