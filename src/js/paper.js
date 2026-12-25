// The words people paste into a chat: day number, stars, a picture of the town at the end, and who was sent packing.
// The picture is the best try's town: 🔥 a freed home, ⬛ a home still buried, 💥 the mansion burned, 🏰 the mansion standing.
(function (FA) {
  const plural = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`;
  function words(r, link) {
    const { name, them = 'him' } = r.town.toad, b = r.best, house = r.town.layout.join('').indexOf('0'), homes = 24;
    const cells = b.free.map((f, i) => i === house ? (b.fell ? '💥' : '🏰') : f ? '🔥' : '⬛');
    const grid = [0, 1, 2, 3, 4].map(row => cells.slice(row * 5, row * 5 + 5).join(''));
    const head = `${FA.SITE.plain}${r.day ? ` #${r.day}` : ''} 🔥 ${r.town.town}`;
    const score = r.won ? `${'⭐'.repeat(FA.rules.stars(b))} ${b.out}/${homes} neighbors freed` : `🏠 ${b.out}/${homes} neighbors freed`;
    const end = r.won ? `${name} sent packing on try ${r.tries.indexOf(b) + 1} 🐸💨` : `${name} cheated 🐸 Can you send ${them} packing?`;
    return [head, score, ...grid, end, ...(link ? [link] : [])].join('\n');
  }
  FA.paper = { words, plural };
})(window.FA);
