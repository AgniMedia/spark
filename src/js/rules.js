// The rules of the burn. No drawing, no timing, no state.
(function (FA) {
  const SIDE = 5, CELLS = 25, TRIES = 3, SPARKS = 3, FALL = 16; // FALL: free this many homes and the mansion burns
  const NEAR = [...Array(CELLS)].map((_, i) => {
    const r = i / SIDE | 0, c = i % SIDE, o = [];
    if (r) o.push(i - SIDE); if (r < SIDE - 1) o.push(i + SIDE); if (c) o.push(i - 1); if (c < SIDE - 1) o.push(i + 1);
    return o;
  });
  const board = town => {
    const need = [...town.layout.join('')].map(Number), house = need.indexOf(0);
    need[house] = FALL;
    return { need, house, homes: CELLS - 1, solution: (town.solution || []).map(([r, c]) => (r - 1) * SIDE + c - 1) };
  };
  // Everyone whose burned neighbors now cover all their bills, and the mansion once enough homes are free.
  const nextWave = (b, free) => { const w = []; for (let i = 0; i < CELLS; i++) if (!free[i] && (i === b.house ? free.filter((f, j) => f && j !== i).length >= FALL : NEAR[i].filter(j => free[j]).length >= b.need[i])) w.push(i); return w; };
  // Two results: did the mansion burn (fell), and what share of the homes went free (pct). Burning it always beats not burning it.
  const score = (b, out) => Math.round(100 * out / b.homes);
  // Stars: 1 for burning the mansion, 2 if at least 20 homes are free, 3 if every home is. No mansion, no stars.
  const stars = t => !t.fell ? 0 : t.pct === 100 ? 3 : t.pct >= 83 ? 2 : 1;
  function burn(b, sparks) {
    const free = Array(CELLS).fill(false), waves = [];
    for (let w = [...sparks]; w.length; w = nextWave(b, free)) { w.forEach(i => { free[i] = true; }); waves.push(w); }
    const out = free.filter((f, i) => f && i !== b.house).length;
    return { waves, free, out, pct: score(b, out), fell: free[b.house] };
  }
  FA.rules = { SIDE, CELLS, TRIES, SPARKS, FALL, NEAR, board, nextWave, burn, score, stars };
})(window.FA);
