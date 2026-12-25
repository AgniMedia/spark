// The words people paste into a chat: day and town, the score, a picture of the town at the end, and a dry last line.
// The picture is the best try's town: 🔥 a freed home, ⬛ a home still buried, 💥 the mansion burned, 🏛️ the mansion standing.
// The last line has to fit every toad, landlord or not.
(function (FA) {
  const plural = (n, a) => `${n} ${a}${n === 1 ? '' : 's'}`;
  function words(r, link) {
    const { name } = r.town.toad, b = r.best, house = r.town.layout.join('').indexOf('0'), homes = 24, s = FA.rules.stars(b);
    const cells = b.free.map((f, i) => i === house ? (b.fell ? '💥' : '🏛️') : f ? '🔥' : '⬛');
    const grid = [0, 1, 2, 3, 4].map(row => cells.slice(row * 5, row * 5 + 5).join(''));
    const head = `${FA.SITE.plain}${r.day ? ` #${r.day}` : ''} · ${r.town.town}`;
    const score = r.won ? `${b.out}/${homes} homes freed · ${'★'.repeat(s)}${'☆'.repeat(3 - s)} · try ${r.tries.indexOf(b) + 1}` : `${b.out}/${homes} homes freed · the mansion stands`;
    const end = r.won ? `${name} has left town.` : `${name} got away. For now.`;
    return [head, score, ...grid, end, ...(link ? [link] : [])].join('\n');
  }
  FA.paper = { words, plural };
})(window.FA);
