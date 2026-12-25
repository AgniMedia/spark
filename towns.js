// One town a day, in the order they are played. After the last one, the list starts again.
// This file is never sent to players: build.js cuts it into one file per day.
// Town, issue and toad belong together: change them as a set.
//   toad.name: the brass plate and the shared text. them: 'her' where the shared text shouldn't say him. wear: the costume (croak.js). crest: the sign on his mansion (town.js).
//   says: smug before the fire, worried as it spreads, panicking just before the mansion falls, leaving as he runs.
// bills name the three slabs in the opening film, from the bottom of the pile to the top. The board shows numbers only.
// layout: rows from top to bottom. 1 to 3 is how many fires next door a home needs, 0 is the mansion.
// solution and hint are [row, column], counted from 1. The hint is the first spark of the solution.
// These boards are made for one spark at a time and a mansion that burns at 16 free homes.
// Never put the same theme on two days in a row, or twice in one week.
// Days 8 to 30 are real boards that share one stand-in town for now. To give a day its own town, replace `...LATER` on its line with
// id, town, issue, theme, bills and toad. Leave its place in the list, its layout, its solution and its hint alone.
const LATER = {
  town: 'Overdue', issue: 'Overdue bills', theme: 'later', bills: ['BILL', 'LATE FEE', 'OVERDUE'],
  toad: { name: 'Lord Croakwell', wear: 'plain', crest: 'plain', says: { smug: 'Everything is due. Again.', worried: 'Hey! Those are my bills!', panicking: 'Not the mansion!', leaving: 'I am moving abroad!' } }
};
export default [
  {
    id: 'rentsville', town: 'Rentsville', issue: 'Rent bills', theme: 'rent', bills: ['RENT', 'DEPOSIT', 'DAMAGES'],
    toad: { name: 'Landlord Croakwell', wear: 'lord', crest: 'key', says: { smug: 'Rent is due. Again.', worried: 'Hey! That is my rent!', panicking: 'Not the mansion!', leaving: 'I am moving abroad!' } },
    layout: ['21222', '22222', '10231', '22223', '21112'], solution: [[5, 1], [4, 5], [1, 1]], hint: [5, 1]
  },
  {
    id: 'airbag-flats', town: 'Airbag Flats', issue: 'Shrinking groceries', theme: 'groceries', bills: ['FOOD', 'PRICE UP', 'SMALLER'],
    toad: { name: 'Penny Croakwell', them: 'her', wear: 'penny', crest: 'bag', says: { smug: 'Same price. Smaller bag.', worried: 'Hey! That is my markup!', panicking: 'Not the loyalty cards!', leaving: 'No refunds!' } },
    layout: ['12222', '12132', '22021', '12221', '22222'], solution: [[3, 1], [2, 4], [5, 3]], hint: [3, 1]
  },
  {
    id: 'cancel-lane', town: 'Cancel Lane', issue: 'Gym contracts', theme: 'subscriptions', bills: ['PLAN', 'RENEWAL', 'CANCEL FEE'],
    toad: { name: 'Madame Croakwell', them: 'her', wear: 'madame', crest: 'weight', says: { smug: 'You agreed to this in 2019.', worried: 'Hey! You signed that!', panicking: 'Please hold. Please!', leaving: 'Fine. Canceled!' } },
    layout: ['22322', '31212', '21221', '22023', '22221'], solution: [[2, 1], [1, 3], [4, 5]], hint: [2, 1]
  },
  {
    id: 'rollover', town: 'Rollover', issue: 'Overdraft fees', theme: 'debt', bills: ['BALANCE', 'BANK FEE', 'OVERDRAFT'],
    toad: { name: 'Chip Croakwell', wear: 'chip', crest: 'percent', says: { smug: 'Borrow a little. Owe a lot.', worried: 'Hey! That is my interest!', panicking: 'Let us restructure!', leaving: 'I am pivoting!' } },
    layout: ['22122', '20221', '12223', '21222', '23222'], solution: [[1, 4], [3, 5], [5, 2]], hint: [1, 4]
  },
  {
    id: 'reply-all', town: 'Reply All', issue: 'Late-night work emails', theme: 'overwork', bills: ['WORK', 'MORE WORK', 'REPLY ALL'],
    toad: { name: 'The Chairman', wear: 'chairman', crest: 'mail', says: { smug: 'Record profits. Sadly, no raises.', worried: 'Hey! Who left early?', panicking: 'Protect the bonuses!', leaving: 'I am stepping down!' } },
    layout: ['12222', '20122', '21232', '32222', '21122'], solution: [[5, 4], [4, 1], [2, 5]], hint: [5, 4]
  },
  {
    id: 'big-bill-hill', town: 'Big Bill Hill', issue: 'Power bills', theme: 'utilities', bills: ['POWER', 'USAGE', 'SURCHARGE'],
    toad: { name: 'Big Bill Croakwell', wear: 'bill', crest: 'bolt', says: { smug: 'Your bill is big. So am I.', worried: 'Who is making free heat?', panicking: 'Cut the power! Any power!', leaving: 'You will hear from my meter!' } },
    layout: ['22122', '22221', '23101', '32222', '12221'], solution: [[2, 4], [3, 2], [4, 1]], hint: [2, 4]
  },
  {
    id: 'filing-point', town: 'Filing Point', issue: 'Tax filing fees', theme: 'paperwork', bills: ['FORM', 'COPY', 'FILING FEE'],
    toad: { name: 'Reginald Croakwell', wear: 'reginald', crest: 'form', says: { smug: 'Wrong form. Next!', worried: 'Do you have a permit for that?', panicking: 'Not the filing cabinets!', leaving: 'I am on my lunch break!' } },
    layout: ['12121', '22023', '23212', '12122', '22222'], solution: [[1, 2], [3, 2], [5, 5]], hint: [1, 2]
  },
  { ...LATER, id: 'day-8', layout: ['12222', '22311', '12021', '22222', '21232'], solution: [[2, 3], [1, 2], [5, 4]], hint: [2, 3] },
  { ...LATER, id: 'day-9', layout: ['23222', '12301', '11132', '22222', '22222'], solution: [[3, 4], [5, 1], [1, 2]], hint: [3, 4] },
  { ...LATER, id: 'day-10', layout: ['22222', '21221', '12232', '20213', '12222'], solution: [[1, 2], [1, 4], [4, 5]], hint: [1, 2] },
  { ...LATER, id: 'day-11', layout: ['23222', '12022', '23222', '21222', '21221'], solution: [[3, 2], [3, 4], [1, 2]], hint: [3, 2] },
  { ...LATER, id: 'day-12', layout: ['21332', '22222', '32122', '12201', '22122'], solution: [[1, 1], [3, 1], [1, 4]], hint: [1, 1] },
  { ...LATER, id: 'day-13', layout: ['22211', '22222', '20322', '23312', '22121'], solution: [[2, 4], [3, 3], [4, 1]], hint: [2, 4] },
  { ...LATER, id: 'day-14', layout: ['22321', '22223', '12201', '23121', '22212'], solution: [[2, 5], [4, 2], [1, 3]], hint: [2, 5] },
  { ...LATER, id: 'day-15', layout: ['22321', '20221', '22312', '23222', '21221'], solution: [[3, 3], [4, 5], [1, 1]], hint: [3, 3] },
  { ...LATER, id: 'day-16', layout: ['22212', '11222', '12322', '23022', '22112'], solution: [[4, 1], [1, 3], [3, 5]], hint: [4, 1] },
  { ...LATER, id: 'day-17', layout: ['21222', '32312', '22021', '32222', '12112'], solution: [[4, 3], [2, 3], [2, 1]], hint: [4, 3] },
  { ...LATER, id: 'day-18', layout: ['22231', '22231', '12312', '22202', '22111'], solution: [[5, 2], [3, 3], [1, 1]], hint: [5, 2] },
  { ...LATER, id: 'day-19', layout: ['23222', '22021', '22122', '12222', '22132'], solution: [[3, 2], [5, 4], [1, 2]], hint: [3, 2] },
  { ...LATER, id: 'day-20', layout: ['22222', '21221', '32232', '10221', '22212'], solution: [[2, 3], [3, 4], [1, 1]], hint: [2, 3] },
  { ...LATER, id: 'day-21', layout: ['23222', '32212', '12102', '12232', '22221'], solution: [[2, 1], [1, 2], [4, 5]], hint: [2, 1] },
  { ...LATER, id: 'day-22', layout: ['22222', '22102', '22231', '12232', '21222'], solution: [[4, 2], [4, 4], [1, 3]], hint: [4, 2] },
  { ...LATER, id: 'day-23', layout: ['21212', '32221', '12322', '22031', '22222'], solution: [[1, 3], [2, 1], [5, 1]], hint: [1, 3] },
  { ...LATER, id: 'day-24', layout: ['21221', '22312', '20232', '21213', '12222'], solution: [[4, 1], [4, 5], [2, 3]], hint: [4, 1] },
  { ...LATER, id: 'day-25', layout: ['21222', '20321', '12122', '12122', '23232'], solution: [[3, 4], [5, 2], [5, 5]], hint: [3, 4] },
  { ...LATER, id: 'day-26', layout: ['22311', '12222', '23021', '22221', '13222'], solution: [[1, 3], [5, 5], [3, 1]], hint: [1, 3] },
  { ...LATER, id: 'day-27', layout: ['22122', '22222', '21222', '10222', '12331'], solution: [[1, 2], [2, 4], [5, 4]], hint: [1, 2] },
  { ...LATER, id: 'day-28', layout: ['12121', '22201', '22122', '22232', '22222'], solution: [[1, 2], [4, 3], [5, 4]], hint: [1, 2] },
  { ...LATER, id: 'day-29', layout: ['22121', '32222', '12221', '22032', '21122'], solution: [[2, 5], [4, 4], [1, 1]], hint: [2, 5] },
  { ...LATER, id: 'day-30', layout: ['22222', '23022', '11222', '22223', '13121'], solution: [[5, 2], [4, 5], [1, 1]], hint: [5, 2] }
];
