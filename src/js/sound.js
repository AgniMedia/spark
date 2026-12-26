// All sound is made here, on the spot. Nothing plays until the first tap.
(function (FA) {
  let ac, bus, noise, fireGain, on = true, tapped = false;
  // A browser holds sound back until the first tap. Anything started before that would wait and then play all at once, so it is dropped.
  const quiet = () => !ac || !on || !tapped && ac.state !== 'running';
  function wake() {
    if (!on) return; const u = navigator.userActivation; if (!u || u.hasBeenActive) tapped = true;
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.release.value = .18;
      bus = ac.createGain(); bus.gain.value = .9; bus.connect(lim).connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .12 ? 1 : .25);
    } catch (e) { ac = null; }
  }
  const env = (g, at, t, v) => { g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + t); };
  function hiss(f, t, v, d = 0, q = .7, type = 'bandpass') {
    if (quiet()) return; const at = ac.currentTime + d, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, at, t, v); s.connect(b).connect(g).connect(bus); s.start(at, Math.random() * .5); s.stop(at + t);
  }
  function tone(f, t, v, type = 'triangle', to = 0, d = 0) {
    if (quiet()) return; const at = ac.currentTime + d, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + t); env(g, at, t, v); o.connect(g).connect(bus); o.start(at); o.stop(at + t);
  }
  const SCALE = [196, 220, 262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  const clap = (v, d = 0) => { for (const k of [0, .011, .024]) hiss(1500, .09, v, d + k, 1.1); };
  const drum = (v, d = 0) => tone(130, .2, v, 'sine', 44, d);
  FA.sound = {
    wake, get ready() { return !!ac && on && ac.state === 'running'; }, get on() { return on; }, set on(v) { on = v; if (v) wake(); else FA.sound.roar(0); },
    place: n => tone(420 + n * 90, .1, .1), lift: () => tone(300, .08, .08), no: () => tone(150, .12, .1),
    strike: () => { hiss(1800, .7, .35); tone(110, .5, .25, 'sine', 50); },
    rise(t) { tone(55, t, .3, 'sawtooth', 210); for (let k = 0; k < 9; k++) drum(.08 + k * .025, t * (1 - Math.pow(1 - k / 9, 1.7))); hiss(700, t, .16, 0, .5); },
    crackle: () => hiss(2400, .16, .1),
    // One note and one hiss for each wave, higher every time and louder with more homes. Then the mansion.
    wave(r, n) { tone(SCALE[Math.min(r, 15)], .28, .16); hiss(900 + r * 110, .35, .16 + n * .03); },
    fall() { tone(120, .12, .2, 'sawtooth', 70); tone(140, .2, .2, 'sawtooth', 60, .13); tone(60, 1, .4, 'sine', 28); hiss(350, 1.1, .5); },
    // The fire's own sound, as loud as the fire is big. It fades by itself if nothing feeds it.
    roar(v) {
      if (!ac) return; const at = ac.currentTime; if (!fireGain) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); fireGain = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = 520; fireGain.gain.value = 0; s.connect(b).connect(fireGain).connect(bus); s.start(); }
      const g = fireGain.gain; g.cancelScheduledValues(at); if (v && on) { g.setTargetAtTime(.1 + v * .34, at, .16); g.setTargetAtTime(0, at + 1.1, .25); } else g.setTargetAtTime(0, at, .12);
    },
    home: n => { if (n) [392, 494, 587].forEach((f, k) => tone(f, .7, .08, 'triangle', 0, k * .1)); },
    croak: () => { tone(120, .12, .2, 'sawtooth', 70); tone(140, .2, .2, 'sawtooth', 60, .13); },
    offended: () => { [[150, 90, .16], [170, 80, .2], [230, 58, .5]].forEach(([a, b, t], k) => { tone(a, t, .2, 'sawtooth', b, k * .19); tone(a * 1.5, t, .07, 'square', b * 1.5, k * .19); }); },
    snore: () => { tone(70, .5, .07, 'sawtooth', 96); tone(96, .5, .05, 'sawtooth', 62, .55); },
    finale: () => { tone(55, 1.5, .5, 'sine', 24); hiss(260, 1.6, .55, 0, .5, 'lowpass'); for (let k = 0; k < 6; k++) { drum(.4 - k * .04, .1 + k * .13); hiss(700 + k * 260, .3, .24, .1 + k * .13); tone(SCALE[6 + k], .5, .09, 'triangle', 0, .12 + k * .13); } },
    crash: () => { tone(60, 1, .42, 'sine', 28); hiss(350, 1.1, .5); hiss(180, 1.4, .5, .05, .5, 'lowpass'); for (let k = 0; k < 5; k++) hiss(500 + k * 260, .16, .24, .16 + k * .11); },
    cheer: () => { for (let k = 0; k < 14; k++) { const f = 320 + Math.random() * 420; tone(f, .5 + Math.random() * .8, .022, 'sawtooth', f * (1.1 + Math.random() * .35), k * .05); } hiss(1100, 1.7, .22, .1, .4); hiss(2100, 1.3, .12, .2, .6); for (let k = 0; k < 9; k++) clap(.1, .25 + k * .13 + Math.random() * .04); },
    tune: () => [262, 330, 392, 523, 659].forEach((f, k) => tone(f, 1.1, .11, 'triangle', 0, .5 + k * .11)),
    stamp: () => { tone(80, .35, .5, 'square', 40); hiss(400, .18, .5); },
    thud: n => { tone(95 - n * 12, .22, .32, 'sine', 40); hiss(500, .12, .22); },
    paper: () => hiss(2600, .28, .14, 0, .4), tap: () => tone(520, .05, .06)
  };
})(window.FA);
