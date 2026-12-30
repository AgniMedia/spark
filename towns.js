// Every town with its board. Days 1 to 30 play them in this order. After that, order.js says which one each day plays.
// This file is never sent to players: build.js cuts it into one file per day.
// Town, issue and toad belong together: change them as a set.
//   toad.name: the brass plate and the shared text. them: 'her' where the shared text shouldn't say him. wear: the costume (croak.js). crest: the sign on his mansion (town.js).
//   says: smug before the fire, worried as it spreads, panicking just before the mansion falls, leaving as he runs.
// bills are each town's own three, from the bottom of the pile to the top. Nothing shows them for now: the board has numbers only, and the opening film uses `film` in config.js.
// layout: rows from top to bottom. 1 to 3 is how many fires next door a home needs, 0 is the mansion.
// solution and hint are [row, column], counted from 1. The hint is the first spark of the solution.
// These boards are made for one spark at a time and a mansion that burns at 16 free homes.
// Never put the same theme on two days in a row, or twice in one week.
// A line with `again` brings back an earlier town, with its issue, bills and toad, on a new board. To give that day a town of its own, replace `again` with
// town, issue, theme, bills and toad. Leave its id, its place in the list, its layout, its solution and its hint alone.
const LIST = [
  {
    id: 'rentsville', town: 'Rentsville', issue: 'Rent bills', theme: 'rent', bills: ['RENT', 'DEPOSIT', 'DAMAGES'],
    toad: { name: 'Landlord Croakwell', wear: 'lord', crest: 'key', says: { smug: 'Rent is due. Again.', worried: 'Hey! That is my rent!', panicking: 'Not the mansion!', leaving: 'I am moving abroad!' } },
    layout: ['21222', '22222', '10231', '22223', '21112'], solution: [[5, 1], [4, 5], [1, 1]], hint: [5, 1]
  },
  {
    id: 'airbag-flats', town: 'Priceville', issue: 'Grocery bills', theme: 'groceries', bills: ['FOOD', 'PRICE UP', 'PRICE UP AGAIN'],
    toad: { name: 'Penny Croakwell', them: 'her', wear: 'penny', crest: 'bag', says: { smug: 'Eggs? We offer financing.', worried: 'Hey! That is my markup!', panicking: 'Not the loyalty cards!', leaving: 'No refunds!' } },
    layout: ['12222', '12132', '22021', '12221', '22222'], solution: [[3, 1], [2, 4], [5, 3]], hint: [3, 1]
  },
  {
    id: 'urgent-fare', town: 'Urgent Fare', issue: 'Medical costs', theme: 'health', bills: ['CHECKUP', 'LAB TEST', 'FACILITY FEE'],
    toad: { name: 'Ailene Croakwell', them: 'her', wear: 'madame', crest: 'form', says: { smug: 'Does it hurt? Wait for the bill.', worried: 'Hey! That was a billable fire!', panicking: 'Is there a doctor in the mansion?', leaving: 'I need a second opinion!' } },
    layout: ['22322', '31212', '21221', '22023', '22221'], solution: [[2, 1], [1, 3], [4, 5]], hint: [2, 1]
  },
  {
    id: 'rollover', town: 'Overdraft Creek', issue: 'Bank fees', theme: 'debt', bills: ['BALANCE', 'BANK FEE', 'OVERDRAFT'],
    toad: { name: 'Chip Croakwell', wear: 'chip', crest: 'percent', says: { smug: 'Borrow a little. Owe a lot.', worried: 'Hey! That is my interest!', panicking: 'Let us restructure!', leaving: 'I am pivoting!' } },
    layout: ['22122', '20221', '12223', '21222', '23222'], solution: [[1, 4], [3, 5], [5, 2]], hint: [1, 4]
  },
  {
    id: 'ghostwick', town: 'Ghostwick', issue: 'Ghost jobs', theme: 'jobs', bills: ['APPLY', 'APPLY AGAIN', 'NO REPLY'],
    toad: { name: 'Hiram Croakwell', wear: 'chairman', crest: 'mail', says: { smug: 'Great interview. We chose nobody.', worried: 'Hey! Who read the job post?', panicking: 'Wait! We are hiring! Really!', leaving: 'We will be in touch!' } },
    layout: ['12222', '20122', '21232', '32222', '21122'], solution: [[5, 4], [4, 1], [2, 5]], hint: [5, 4]
  },
  {
    id: 'big-bill-hill', town: 'Big Bill Hill', issue: 'Power bills', theme: 'utilities', bills: ['POWER', 'USAGE', 'SURCHARGE'],
    toad: { name: 'Big Bill Croakwell', wear: 'bill', crest: 'bolt', says: { smug: 'Your bill is big. So am I.', worried: 'Who is making free heat?', panicking: 'Cut the power! Any power!', leaving: 'You will hear from my meter!' } },
    layout: ['22122', '22221', '23101', '32222', '12221'], solution: [[2, 4], [3, 2], [4, 1]], hint: [2, 4]
  },
  {
    id: 'fine-print', town: 'Fine Print', issue: 'Hidden fees', theme: 'hidden-fees', bills: ['SERVICE FEE', 'BOOKING FEE', 'FEE FEE'],
    toad: { name: 'Addison Croakwell', wear: 'reginald', crest: 'form', says: { smug: 'There is a fee for that fee.', worried: 'Hey! Sparks cost extra!', panicking: 'Not the processing center!', leaving: 'This exit is non-refundable!' } },
    layout: ['12121', '22023', '23212', '12122', '22222'], solution: [[1, 2], [3, 2], [5, 5]], hint: [1, 2]
  },
  {
    id: 'loan-oak', town: 'Loan Oak', issue: 'Student loans', theme: 'student-loans', bills: ['LOAN', 'INTEREST', 'MORE INTEREST'],
    toad: { name: 'Owen Croakwell', wear: 'chip', crest: 'percent', says: { smug: 'Thirty years will fly by.', worried: 'Hey! You still owe interest!', panicking: 'Not the interest!', leaving: 'I am deferring myself!' } },
    layout: ['12222', '22311', '12021', '22222', '21232'], solution: [[2, 3], [1, 2], [5, 4]], hint: [2, 3]
  },
  {
    id: 'premium-point', town: 'Premium Point', issue: 'Home insurance hikes', theme: 'home-insurance', bills: ['PREMIUM', 'PRICE HIKE', 'DROPPED'],
    toad: { name: 'Claus Croakwell', wear: 'lord', crest: 'key', says: { smug: 'You are covered. Except for that.', worried: 'Hey! Read the fine print!', panicking: 'Am I covered for this?', leaving: 'Consider your policy dropped!' } },
    layout: ['23222', '12301', '11132', '22222', '22222'], solution: [[3, 4], [5, 1], [1, 2]], hint: [3, 4]
  },
  {
    id: 'st-invoice', town: 'St. Invoice', issue: 'Hospital bills', theme: 'health', bills: ['VISIT', 'ASPIRIN', 'MYSTERY FEE'],
    toad: { name: 'Sir Charge Croakwell', wear: 'reginald', crest: 'form', says: { smug: 'The aspirin was $80.', worried: 'Hey! That bill was itemized!', panicking: 'Somebody call a billing code!', leaving: 'I am discharging myself!' } },
    layout: ['22222', '21221', '12232', '20213', '12222'], solution: [[1, 2], [1, 4], [4, 5]], hint: [1, 2]
  },
  {
    id: 'waitlist-woods', town: 'Waitlist Woods', issue: 'Childcare costs', theme: 'childcare', bills: ['DAYCARE', 'WAITLIST FEE', 'LATE PICKUP'],
    toad: { name: 'Nanny Croakwell', them: 'her', wear: 'penny', crest: 'bag', says: { smug: 'Pickup is at 5. Late fee at 5:01.', worried: 'Hey! No running with sparks!', panicking: 'I need a grown-up!', leaving: 'Nap time is over!' } },
    layout: ['23222', '12022', '23222', '21222', '21221'], solution: [[3, 2], [3, 4], [1, 2]], hint: [3, 2]
  },
  {
    id: 'phish-harbor', town: 'Phish Harbor', issue: 'Scam texts', theme: 'scams', bills: ['FAKE TOLL', 'FAKE PARCEL', 'GIFT CARDS'],
    toad: { name: 'Rob Croakwell', wear: 'chip', crest: 'mail', says: { smug: 'Your package is waiting. Pay here.', worried: 'Hey! Do not hang up!', panicking: 'Quick! Send me gift cards!', leaving: 'New number, who is this?' } },
    layout: ['21332', '22222', '32122', '12201', '22122'], solution: [[1, 1], [3, 1], [1, 4]], hint: [1, 1]
  },
  {
    id: 'resume-gap', town: 'Resume Gap', issue: 'Unemployment', theme: 'jobs', bills: ['JOB HUNT', 'ROUND SIX', 'OVERQUALIFIED'],
    toad: { name: 'Hunter Croakwell', wear: 'chairman', crest: 'form', says: { smug: 'Entry level. Ten years needed.', worried: 'Hey! Let us circle back!', panicking: 'I have a gap in my mansion!', leaving: 'I am exploring opportunities!' } },
    layout: ['22211', '22222', '20322', '23312', '22121'], solution: [[2, 4], [3, 3], [4, 1]], hint: [2, 4]
  },
  { id: 'day-14', again: 'rentsville', layout: ['22321', '22223', '12201', '23121', '22212'], solution: [[2, 5], [4, 2], [1, 3]], hint: [2, 5] },
  {
    id: 'upper-tuition', town: 'Upper Tuition', issue: 'College costs', theme: 'college', bills: ['TUITION', 'TEXTBOOK', 'CAMPUS FEE'],
    toad: { name: 'Dean Croakwell', wear: 'lord', crest: 'percent', says: { smug: 'New edition. Same book. $300.', worried: 'Hey! That is my endowment!', panicking: 'Not the new stadium!', leaving: 'I am taking a sabbatical!' } },
    layout: ['22321', '20221', '22312', '23222', '21221'], solution: [[3, 3], [4, 5], [1, 1]], hint: [3, 3]
  },
  { id: 'day-16', again: 'big-bill-hill', layout: ['22212', '11222', '12322', '23022', '22112'], solution: [[4, 1], [1, 3], [3, 5]], hint: [4, 1] },
  {
    id: 'copay-corner', town: 'Copay Corner', issue: 'Drug prices', theme: 'health', bills: ['PILLS', 'COPAY', 'NEW PRICE'],
    toad: { name: 'Phil Croakwell', wear: 'penny', crest: 'bag', says: { smug: 'Same pill. New price.', worried: 'Hey! That is my markup!', panicking: 'I feel some side effects!', leaving: 'Refill me somewhere else!' } },
    layout: ['21222', '32312', '22021', '32222', '12112'], solution: [[4, 3], [2, 3], [2, 1]], hint: [4, 3]
  },
  { id: 'day-18', again: 'rollover', layout: ['22231', '22231', '12312', '22202', '22111'], solution: [[5, 2], [3, 3], [1, 1]], hint: [5, 2] },
  { id: 'day-19', again: 'airbag-flats', layout: ['23222', '22021', '22122', '12222', '22132'], solution: [[3, 2], [5, 4], [1, 2]], hint: [3, 2] },
  { id: 'day-20', again: 'ghostwick', layout: ['22222', '21221', '32232', '10221', '22212'], solution: [[2, 3], [3, 4], [1, 1]], hint: [2, 3] },
  { id: 'day-21', again: 'fine-print', layout: ['23222', '32212', '12102', '12232', '22221'], solution: [[2, 1], [1, 2], [4, 5]], hint: [2, 1] },
  { id: 'day-22', again: 'loan-oak', layout: ['22222', '22102', '22231', '12232', '21222'], solution: [[4, 2], [4, 4], [1, 3]], hint: [4, 2] },
  { id: 'day-23', again: 'premium-point', layout: ['21212', '32221', '12322', '22031', '22222'], solution: [[1, 3], [2, 1], [5, 1]], hint: [1, 3] },
  {
    id: 'next-available', town: 'Next Available', issue: 'Doctor wait times', theme: 'health', bills: ['REFERRAL', 'WAITLIST', 'RESCHEDULED'],
    toad: { name: 'Wade Croakwell', wear: 'reginald', crest: 'form', says: { smug: 'Next opening? How is 2028?', worried: 'Hey! Do you have a referral?', panicking: 'I need to be seen today!', leaving: 'The doctor is out!' } },
    layout: ['21221', '22312', '20232', '21213', '12222'], solution: [[4, 1], [4, 5], [2, 3]], hint: [4, 1]
  },
  { id: 'day-25', again: 'waitlist-woods', layout: ['21222', '20321', '12122', '12122', '23232'], solution: [[3, 4], [5, 2], [5, 5]], hint: [3, 4] },
  { id: 'day-26', again: 'phish-harbor', layout: ['22311', '12222', '23021', '22221', '13222'], solution: [[1, 3], [5, 5], [3, 1]], hint: [1, 3] },
  { id: 'day-27', again: 'resume-gap', layout: ['22122', '22222', '21222', '10222', '12331'], solution: [[1, 2], [2, 4], [5, 4]], hint: [1, 2] },
  { id: 'day-28', again: 'upper-tuition', layout: ['12121', '22201', '22122', '22232', '22222'], solution: [[1, 2], [4, 3], [5, 4]], hint: [1, 2] },
  { id: 'day-29', again: 'fine-print', layout: ['22121', '32222', '12221', '22032', '21122'], solution: [[2, 5], [4, 4], [1, 1]], hint: [2, 5] },
  { id: 'day-30', again: 'loan-oak', layout: ['22222', '23022', '11222', '22223', '13121'], solution: [[5, 2], [4, 5], [1, 1]], hint: [5, 2] }
];
export default LIST.map(t => {
  if (!t.again) return t;
  const first = LIST.find(q => q.id === t.again && q.town); if (!first) throw new Error(`${t.id} in towns.js brings back ${t.again}, but no town has that id`);
  return { ...first, ...t };
});
