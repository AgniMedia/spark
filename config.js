// The one place for the game's name, web address and first day. After a change on GitHub, the site rebuilds itself.
export default {
  name: 'Burn the Bills',                     // as written in a sentence
  logo: ['BURN', 'THE BILLS'],               // the same name in two halves, one per color
  tagline: 'Spark the fire. Free the town.',
  description: 'Place three sparks, watch the fire spread, and free your neighbors from the fees burying them. A new 2-minute puzzle every day.',
  motto: 'Lead the revolution.',
  city: 'Overdue',
  url: 'https://burnthebills.com',                              // the web address, such as 'https://example.com'. Left empty, Vercel's own address is used.
  start: '2027-01-02',                    // launch day: when the first town is played. Anyone who opens the game earlier gets that town too.
  counts: '',                             // Vercel Analytics: empty means off. See README.md
  umami: 'b6e5431f-bac0-4102-8c74-2fe2d9e966b3', // Umami website ID: counts visits and the game's moments. Empty means off.
  hosts: ['burnthebills.com', 'www.burnthebills.com', 'playsparktacus.com', 'www.playsparktacus.com'], // every address that opens the game: Umami counts visits on these only
  save: 'overdue-5',                      // where progress is kept on the player's device
  lines: { whiff: 'What is that smell?', playerFails: 'Thank you for your cooperation.' }, // what every toad says
  film: ['RENT', 'MEDICAL', 'STUDENT LOAN'], // the three bills that land in the opening film, first to last
  go: 'Light a spark'
};
