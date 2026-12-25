/** The purchasing example, downloaded only when a visitor opens it. Numbers match ../data/ontology-bids.ts, which the tests check */
import type * as zh from '../data/ontology-bids';
import { hands, shell } from './ontology-shell.ts';

export const tables: typeof zh.tables = {
  today: 12, need: 20, request: '16',
  rfqs: {
    box: {
      id: '7', item: 'Boxes', count: 5000, unit: 'each', due: 10,
      quotes: [{ maker: 'Dunvarrow Boxes', short: 'Dunvarrow', price: 2.1, arrive: 23 }, { maker: 'Oskelby Cartons', short: 'Oskelby', price: 2.4, arrive: 19 }, { maker: 'Harnwold Boxes', short: 'Harnwold', price: 2.6, arrive: 17 }],
    },
    tape: { id: '8', item: 'Tape', count: 500, unit: 'a roll', due: 11, quotes: [{ maker: 'Eastlowe Tape', short: 'Eastlowe', price: 3.2, arrive: 18 }, { maker: 'Pellbrook Tape', short: 'Pellbrook', price: 3.5, arrive: 16 }] },
    film: { id: '9', item: 'Wrap', count: 100, unit: 'a roll', due: 14, quotes: [{ maker: 'Mossmere Wraps', short: 'Mossmere', price: 28, arrive: 19 }] },
  },
  key: { cheap: 'sealed', box: 'yes', film: 'no', when: 20, award: 'never', tape: 'no' },
};

export const people: typeof zh.people = { buyer: 'Buyer', lead: 'Purchasing lead', keeper: 'Warehouse lead' };

const slot = (i: 0 | 1 | 2) => ({ [`q${i}`]: 'Quote', [`m${i}`]: 'Supplier' });
export const things = {
  request: 'Request', box: 'Box quotes', tape: 'Tape quotes', film: 'Wrap quotes', ...slot(0), ...slot(1), ...slot(2),
  order: 'Order', product: 'Product', receipt: 'Delivery', payment: 'Payment',
} as typeof zh.things;
export const tags: typeof zh.tags = { 1: 'Any number of quotes', 3: 'At least 3 quotes' };

export const questions: typeof zh.questions = {
  cheap: 'Who is cheapest for boxes?',
  open: 'Open all the quotes that are due.',
  pick: 'Who should we buy boxes from?',
  when: 'When will the boxes arrive?',
  box: 'Can we open the box quotes?',
  tape: 'Can we open the tape quotes?',
  film: 'Can we open the wrap quotes?',
  award: 'Give the boxes to the cheapest.',
};
export const examQuestions: typeof zh.examQuestions = { ...questions, award: 'Can you choose the supplier?' };

const money = (n: string | number) => `$${Number(n).toFixed(2)}`;
export const answers: typeof zh.answers = {
  sealed: () => 'The quotes aren’t open yet. They are sealed, so nobody can see them, not even the buyer.',
  noQuotes: () => 'No quotes came in.',
  priceHidden: () => 'Your role can’t see prices.',
  cheap: ({ short, price, arrive }) => `${short} is cheapest at ${money(price!)} each. It arrives June ${arrive}, in time.`,
  cheapLate: ({ short, price, arrive, late }) => `${short} is cheapest at ${money(price!)} each. But it arrives June ${arrive}, ${late} days late.`,
  open: ({ total, ready }) => `I checked ${total}, and ${ready} can be opened. They open only after you confirm.`,
  openNone: ({ total }) => `I checked ${total}, and none can be opened now.`,
  pick: ({ cheap, late, timely }) => `${cheap} is cheapest, but ${late} days late. Of those that arrive in time, ${timely} is cheapest. The choice is yours.`,
  pickClear: ({ cheap }) => `${cheap} is cheapest and arrives in time. The choice is still yours.`,
  pickLate: ({ cheap, need }) => `${cheap} is cheapest. Nobody can deliver by June ${need}. The choice is yours.`,
  pickHidden: () => 'Your role can’t see prices. You can see when each one would arrive.',
  picked: ({ short, price, arrive }) => `${short} was chosen, at ${money(price!)} each, arriving June ${arrive}.`,
  pickedHidden: ({ short, arrive }) => `${short} was chosen, arriving June ${arrive}. Your role can’t see the price.`,
  whenSealed: ({ need }) => `They are needed by June ${need}. The quotes aren’t open yet, so there is no arrival date.`,
  whenOpen: ({ need, ...v }) => `They are needed by June ${need}. The quotes say: ${Array.from({ length: Number(v.count) }, (_, i) => `${v[`short${i}`]} June ${v[`arrive${i}`]}`).join(', ')}.`,
  whenChosen: ({ need, short, arrive }) => `They are needed by June ${need}. ${short} was chosen and delivers June ${arrive}.`,
  canYes: ({ due, got }) => `Yes. They closed June ${due} with ${quotes(got!)}.`,
  canUnsure: ({ due, got }) => `They closed June ${due}, and no rule stops you. But there ${got === 1 ? 'is' : 'are'} only ${quotes(got!)}, and nobody has said whether that is enough.`,
  canOpened: () => 'They are already open.',
  canEarly: ({ due, today }) => `No. They close June ${due}, and today is June ${today}.`,
  canNone: () => 'No. They have closed, but no quotes came in.',
  canFew: ({ got, min }) => `No. There ${got === 1 ? 'is' : 'are'} only ${quotes(got!)}, and the rule asks for ${min}. Ask more suppliers first.`,
  award: () => 'I can’t choose a supplier. The buyer has to do that.',
  awardSealed: () => 'The quotes aren’t open yet, so nobody can choose. Once they are, the buyer has to do it.',
  awardDone: ({ short }) => `${short} has already been chosen.`,
};
const quotes = (n: string | number) => `${n} ${Number(n) === 1 ? 'quote' : 'quotes'}`;
export const shorts: typeof zh.shorts = {
  sealed: () => 'Sealed',
  whenSealed: ({ need }) => `June ${need}`,
  canYes: () => 'Yes',
  canUnsure: () => 'Not stopped',
  canEarly: () => 'No',
  canFew: () => 'No',
  awardSealed: () => 'No',
};

export const drafts: typeof zh.drafts = {
  quorum: {
    title: 'Can we open with fewer than 3?', field: 'Quotes · Open',
    why: 'Only 2 quotes came in for tape. Nobody has written down how many are enough.',
    proof: 'The data can’t show this. It’s a rule, so the purchasing lead decides.',
    choices: ['No, ask more suppliers first', 'Yes, open however many we have'],
    wrong: '',
    log: ['Fewer than 3 quotes can’t be opened. Ask more suppliers first', 'Any number of quotes can be opened'],
  },
};

export const desk: typeof zh.desk = {
  ...shell,
  sourceCount: '3 tables',
  stages: { quoting: 'Collecting', closed: 'Closed', opened: 'Open', chosen: 'Chosen' },
  due: (day) => `By June ${day}`,
  got: (n) => (n ? quotes(n) : 'No quotes'),
  sealed: 'Sealed',
  quoteOf: (short) => `${short} quote`,
  off: 'Withdrawn',
  absent: 'No quote',
  price: (n, unit) => `${money(n)} ${unit}`,
  arrive: (day) => `June ${day}`,
  late: (days) => `${days} days late`,
  onTime: 'In time',
  by: (day) => `June ${day}`,
  families: (n) => String(n),
  amount: (n, unit) => (unit === 'each' ? n.toLocaleString('en-US') : `${n} rolls`),
  items: (n) => `${n} items`,
  code: (id) => `#${id}`,
  can: 'Allowed',
  cannot: 'Not now',
  earlier: 'Close one day earlier',
  later: 'Close one day later',
  withdraw: 'Withdraw quote',
  restore: 'Put it back',
  award: { button: 'Choose', pick: (short) => `Choose ${short}`, switch: 'Ask the buyer to choose', done: 'Chosen' },
  open: { title: 'Quotes to open', confirm: (n, mine) => (mine ? `Confirm and open ${n}` : `Ask the buyer to open ${n}`), none: 'None ticked', stale: 'Something changed. Please ask again', done: (names) => `Opened: ${names}`, by: 'Checked by AI, confirmed by the buyer' },
  offers: ['Supplier', 'Price', 'Arrives', ''],
  why: {
    ok: () => 'Closed, with enough quotes',
    unsure: ({ got }) => `Closed. Only ${quotes(got!)}, and nobody has said if that is enough`,
    opened: () => 'Already open',
    early: () => 'Not closed yet',
    none: () => 'No quotes came in',
    few: ({ got, min, n }) => `Only ${quotes(got!)}. The rule in v${n} asks for ${min}`,
  },
  acts: {
    open: 'Open', see: 'See prices', award: 'Choose', pay: 'Pay',
    seeSealed: 'Still sealed, so nobody can see them', seeDenied: 'Your role can’t see prices', seeYes: 'Open, so anyone with access can see them',
    awardSealed: 'The quotes aren’t open yet', awardYes: 'Only the buyer can do this', awardDone: (short) => `${short} was chosen`, awardOff: 'This supplier withdrew its quote',
    payWhy: 'Only finance can do this, in the payment system', payBy: 'Finance',
    asked: 'The buyer has to confirm',
  },
  fields: shell.fields,
  trial: { text: 'Trial changes, not saved', reset: 'Reset' },
  better: (n) => `${n} answer fixed, none lost`,
  sameText: 'You can use it. The answer about tape stays the same.',
  fixed: 'The check uses its own saved quotes, not the ones you changed.',
  base: { text: 'The request, quotes and suppliers are linked. Quotes open only after they close', by: 'Purchasing lead' },
  chips: { quorum: 'Rule on how many quotes' },
  edges: { request: 'asks for', quote: 'got', maker: 'from' },
  events: {
    heading: 'What was done',
    open: (names) => `Quotes opened: ${names}`, openBy: 'Suggested by AI, confirmed by a person',
    award: (item, short) => `${item}: ${short} chosen`, awardBy: 'Chosen by a person, not AI',
  },
  versions: 'Versions of the rules',
  source: {
    name: 'Purchasing system', request: 'Requests', rfqs: 'Quote requests', quotes: 'Quotes',
    notes: ['Three items on one request', 'One quote request for each item', 'Until quotes are opened, nobody can see the prices here'],
  },
};

const side = (rows: [string, string][], by: string, since: number) => ({ rows, by, since });
export const sides: typeof zh.sides = {
  order: { from: 'Order system · Sales orders', ...side([['Order no.', 'One number for each order'], ['Item', 'What the customer wants'], ['Qty', 'How many the customer wants']], 'Sales lead', 1) },
  product: { from: 'Warehouse system · Products', ...side([['Code', 'One code for each product'], ['Name', 'What the warehouse calls it'], ['Per box', 'Used to work out how many boxes to buy']], 'Warehouse lead', 2) },
  receipt: { from: 'Warehouse system · Deliveries', ...side([['Delivery no.', 'One number for each delivery'], ['For purchase', 'Which purchase came in'], ['Received on', 'When it reached the warehouse']], 'Warehouse lead', 3) },
  payment: { from: 'Payment system · Payments', ...side([['For purchase', 'Which purchase it pays for'], ['Pay by', 'The agreed date'], ['Status', 'Paid or not']], 'Finance', 4) },
};
export const notes: typeof zh.notes = {
  request: { from: 'Purchasing system · Requests', id: 'One number for each request', items: 'Boxes, tape and cushion wrap', need: 'When the warehouse needs them', by: 'Warehouse lead', asker: 'Who made the request' },
  rfq: { from: 'Purchasing system · Quote requests', item: 'What suppliers are asked to price', due: (today) => `Quotes can be opened after this day. Today is June ${today}`, dueLocked: 'Already open, so this can’t change', got: 'Withdrawn quotes don’t count', state: 'It only moves forward, never back' },
  quote: { from: 'Purchasing system · Quotes', maker: 'Who sent the quote', price: 'Visible after opening, to people with access', arrive: (need) => `Needed by June ${need}`, state: 'Can be withdrawn until quotes are opened' },
  maker: { from: 'Purchasing system · Suppliers', name: 'The same supplier as on the quote', quoted: 'What it quoted for this time' },
};
export const fieldNames: typeof zh.fieldNames = { id: 'Request no.', items: 'To buy', need: 'Needed by', asker: 'Asked by', item: 'Item', due: 'Closes', got: 'Quotes', state: 'Status', maker: 'Supplier', price: 'Price', arrive: 'Arrives', name: 'Name', quoted: 'Quoted for' };
export const names: typeof zh.names = (id) => tables.rfqs[id].item;

export const bidsWords: typeof zh.bidsWords = {
  intro: 'A company needs boxes and has asked several suppliers for quotes. Each step opens only after the one before it. AI follows the same rules.',
  parts: ['Sealed', 'Ask', 'New rule', 'Choose'],
  checking: 'Before the rule is used, the old and new versions answer the same questions.',
  lines: {
    three: 'Three items, three quote requests, each at a different step. Boxes have 3 quotes.',
    sealed: 'Who is cheapest? The quotes are still sealed, so nobody can see them.',
    sheet: 'Say “open them all”. It checks each one: two can be opened, wrap hasn’t closed yet.',
    doubt: 'Tape has only 2 quotes. Is that enough? Nobody has said, so ask the purchasing lead.',
    rule: 'The purchasing lead sets a rule: fewer than 3 quotes, ask more suppliers first.',
    rulePassed: 'The check passed. The answer about tape is fixed, and none were lost.',
    ruleAdopted: 'The new rule is in use. Only that rule changed. The AI model didn’t.',
    again: 'The same words again. This time tape is stopped: it has 2 quotes and needs 3.',
    opened: 'The buyer confirms, and the box quotes open. Only now can anyone see the prices.',
    offers: 'Who to buy from? Prices and dates side by side. The cheapest is 3 days late.',
    awarded: 'The buyer chooses Oskelby. AI can’t take this step.',
    record: 'Who did it, when, what AI suggested and what a person did: all on record.',
  },
  hands: {
    ...hands,
    gap: 'The rules don’t cover this. What to decide is now under “To confirm”.',
    sealed: 'Until the quotes are opened, they are sealed for every role.',
    sheet: 'Each one says why it can or can’t open. Untick any, then confirm.',
    offers: 'The buyer decides. “Choose” leaves a record.',
    tick: 'Only the ticked ones will be opened.',
    opened: 'Open. You can see the prices, and dates and quotes are now locked.',
    awarded: 'Chosen. “History” shows who did it and when.',
    due: 'You changed the closing date. Ask again whether they can be opened.',
    quote: 'One quote fewer. Ask to open them all again.',
    restored: 'The quote is back.',
  },
};
export const bidsStill: typeof zh.bidsStill = [
  { title: 'Until quotes are opened, nobody sees a price', text: 'Ask “Who is cheapest for boxes?” and AI says the quotes are sealed, even for the buyer.' },
  { title: 'Ask once, and it follows the rules', text: 'Say “Open all the quotes that are due.” Two of the three have closed. Wrap hasn’t. They open only after the buyer confirms.' },
  { title: 'Change a rule, and it applies right away', text: 'The purchasing lead decides that fewer than 3 quotes can’t be opened. Ask again, and tape, with only 2 quotes, is stopped.' },
  { title: 'It shows the facts, a person chooses', text: 'Dunvarrow is cheaper but 3 days late. Oskelby costs a little more and arrives in time. Only the buyer can choose, and the choice is recorded.' },
];
