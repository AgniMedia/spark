// The one place for the game's name, web address and first day. After a change on GitHub, the site rebuilds itself.
export default {
  name: 'Sparktacus',                     // as written in a sentence
  logo: ['SPARK', 'TACUS'],               // the same name in two halves, one per color
  tagline: 'Spark the fire. Free the town.',
  description: 'Place three sparks, watch the fire spread, and free your neighbors from the fees burying them. A new 2-minute puzzle every day.',
  motto: 'Lead the revolution.',
  city: 'Overdue',
  url: 'https://playsparktacus.com',                              // the web address, such as 'https://example.com'. Left empty, Vercel's own address is used.
  start: '2026-12-26',                    // launch day: when the first town is played. Anyone who opens the game earlier gets that town too.
  counts: '',                             // empty: nothing is counted. To count players, see README.md
  save: 'overdue-4',                      // where progress is kept on the player's device
  lines: { whiff: 'What is that smell?', playerFails: 'Thank you for your cooperation.' }, // what every toad says
  go: 'Light a spark'
};
