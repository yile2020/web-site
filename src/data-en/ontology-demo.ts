/** The mug example, and the words around it on the ontology page and the home page. Numbers match ../data/ontology-demo.ts, which the tests check.
    The names are invented and were searched first, so none of them belongs to a real company we could find */
import type * as zh from '../data/ontology-demo';
import { hands, shell } from './ontology-shell.ts';

export const tables: typeof zh.tables = {
  order: { id: '1024', client: 'Pipwren Cafe', item: 'Blue mug', need: 50 },
  stock: { code: 'MUG-07', have: 20, held: 15 },
  buy: { id: '35', maker: 'Kilnwick Mugs', item: 'B7 Cobalt', count: 60, planned: 12, due: 15, cost: 8, arrived: false },
  arrivals: [{ date: 'March 8', bought: 60, stored: 60 }, { date: 'April 2', bought: 40, stored: 40 }, { date: 'April 26', bought: 50, stored: 48 }, { date: 'May 19', bought: 60, stored: 60 }],
  key: { have: 20, client: 'Pipwren Cafe', need: 50, maker: 'Kilnwick Mugs', auto: 'no', free: 5, ship: 'short 45', when: 15, remind: 'buyer', returned: null },
};

export const people: typeof zh.people = { buyer: 'Buyer', lead: 'Purchasing lead', sales: 'Sales rep', keeper: 'Warehouse lead' };

export const things: typeof zh.things = {
  order: 'Order', client: 'Customer', product: 'Product', stock: 'Stock', buy: 'Purchase', maker: 'Supplier',
  delivery: 'Shipment', invoice: 'Invoice', price: 'Price list', bin: 'Shelf', address: 'Address', payment: 'Payment',
};
export const edges: typeof zh.edges = { 'order-client': 'placed by', 'order-product': 'for', 'product-stock': 'has', 'buy-maker': 'from' };
export const tags: typeof zh.tags = {
  note: { promised: 'Held = for others', elsewhere: 'Held = elsewhere', spare: 'Held = usable' },
  link: { yes: (t) => `${t.buy.item} = ${t.order.item}`, no: (t) => `${t.buy.item} ≠ ${t.order.item}` },
  action: { buyer: 'Buyer confirms first', ai: 'AI sends it' },
};

const side = (since: number, by: string, rows: [string, string][]): zh.Field[] => rows.map(([name, note], i) => ({ key: String(i), name, note, by, since }));
export const details: typeof zh.details = {
  order: {
    from: 'Order system · Sales orders', id: (t) => t.order.id,
    fields: ({ order }) => [
      { key: 'id', name: 'Order no.', value: order.id, note: 'One number for each order', by: 'Sales lead', since: 1 },
      { key: 'client', name: 'Customer', value: order.client, note: 'Who placed this order', by: 'Sales lead', since: 1 },
      { key: 'item', name: 'Item', value: order.item, note: 'The same as MUG-07 in the warehouse', by: 'Warehouse lead', since: 12 },
      { key: 'need', name: 'Qty', value: String(order.need), note: 'How many the customer wants', by: 'Sales lead', since: 1 },
      { key: 'state', name: 'Status', value: 'Not shipped', note: 'Changes when it leaves the warehouse', by: 'Warehouse lead', since: 3 },
    ],
  },
  client: {
    from: 'Order system · Customers', id: () => '',
    fields: ({ order }) => [
      { key: 'name', name: 'Name', value: order.client, note: 'The same customer as on the order', by: 'Sales lead', since: 1 },
      { key: 'open', name: 'To ship', value: '1 order', note: 'Orders with the status “Not shipped”', by: 'Sales lead', since: 5 },
    ],
  },
  product: {
    from: 'Warehouse system · Products', id: (t) => t.stock.code,
    fields: ({ order, stock }) => [
      { key: 'name', name: 'Name', value: order.item, note: 'What orders call it', by: 'Warehouse lead', since: 12 },
      { key: 'code', name: 'Code', value: stock.code, note: 'What the warehouse calls it. One code, one product', by: 'Warehouse lead', since: 2 },
    ],
  },
  stock: {
    from: 'Warehouse system · Stock', id: (t) => t.stock.code,
    fields: ({ stock }) => [
      { key: 'have', name: 'In stock', value: String(stock.have), note: 'How many are in this warehouse now', by: 'Warehouse lead', since: 2, edit: true },
      { key: 'held', name: 'Held', value: String(stock.held), spot: 'note', edit: true },
      { key: 'code', name: 'Code', value: stock.code, note: 'The product’s code', by: 'Warehouse lead', since: 2 },
      { key: 'look', name: 'Look up', note: 'Only reads, changes nothing, so no need to ask', by: 'Warehouse lead', since: 2, tier: 'free' },
    ],
  },
  buy: {
    from: 'Purchasing sheet · Orders placed', id: (t) => `PO ${t.buy.id}`,
    fields: ({ buy }) => [
      { key: 'item', name: 'Item', value: buy.item, spot: 'link' },
      { key: 'due', name: 'Due', value: buy.arrived ? 'Arrived' : `June ${buy.due}`, note: buy.arrived ? `All ${buy.count} are in the warehouse` : `Not here yet. First due June ${buy.planned}`, by: 'Buyer', since: 6, arrive: true },
      { key: 'cost', name: 'Cost', value: `$${buy.cost} each`, note: 'Only purchasing can see this', by: 'Purchasing lead', since: 6, secret: true },
      { key: 'count', name: 'Qty', value: String(buy.count), note: 'How many we ordered', by: 'Buyer', since: 4 },
      { key: 'id', name: 'PO no.', value: buy.id, note: 'One number for each purchase', by: 'Buyer', since: 4 },
    ],
  },
  maker: {
    from: 'Purchasing sheet · Suppliers', id: () => '',
    fields: ({ buy }) => [
      { key: 'name', name: 'Name', value: buy.maker, note: 'The same supplier as on the purchase', by: 'Buyer', since: 4 },
      { key: 'open', name: 'On order', value: buy.arrived ? 'None' : '1 purchase', note: 'Purchases that haven’t arrived', by: 'Buyer', since: 4 },
      { key: 'act', name: 'Can do', spot: 'action', tier: 'ask' },
    ],
  },
  delivery: { from: 'Warehouse system · Shipments', fields: () => side(7, 'Warehouse lead', [['Shipment no.', 'One number for each shipment'], ['For order', 'Which order it fills'], ['Shipped on', 'When it left the warehouse']]) },
  invoice: { from: 'Order system · Invoices', fields: () => side(8, 'Finance', [['Invoice no.', 'One number for each invoice'], ['For order', 'Which order it bills'], ['Amount', 'Tax included']]) },
  price: { from: 'Order system · Price list', fields: () => side(8, 'Sales lead', [['Product', 'Priced by product code'], ['Unit price', 'What customers pay'], ['Starts', 'The first day of this price']]) },
  bin: { from: 'Warehouse system · Shelves', fields: () => side(9, 'Warehouse lead', [['Shelf no.', 'Where it is in the warehouse'], ['Holds', 'Listed by product code'], ['Last count', 'When it was last counted']]) },
  address: { from: 'Order system · Addresses', fields: () => side(5, 'Sales lead', [['Customer', 'Whose address it is'], ['Ship to', 'Where the goods go'], ['Phone', 'Only for the delivery driver']]) },
  payment: { from: 'Purchasing sheet · Payments', fields: () => side(10, 'Finance', [['For purchase', 'Which purchase it pays for'], ['Pay by', 'The agreed date'], ['Status', 'Paid or not']]).concat({ key: 'pay', name: 'Pay', note: 'Only finance can do this, in the payment system', by: 'Finance', since: 10, tier: 'never' }) },
};
export const filled: typeof zh.filled = {
  note: { promised: 'Promised to other customers, so it can’t be used', elsewhere: 'Kept in another warehouse', spare: 'Set aside, but urgent orders can use it' },
  link: { yes: (t) => `The same as ${t.order.item}, code ${t.stock.code}`, no: (t) => `Not the ${t.order.item.toLowerCase()}, a different one` },
  action: { buyer: 'Remind supplier: sent only after the buyer confirms', ai: 'Remind supplier: AI sends it without asking' },
  urge: { yes: 'You can remind them now', no: 'No need now, it has arrived' },
};
export const freeField: typeof zh.freeField = { name: 'Can ship', note: 'In stock minus held', from: 'Calculated' };

export const questions: typeof zh.questions = {
  have: 'How many blue mugs are in stock?',
  client: 'Who placed order 1024?',
  need: 'How many does order 1024 need?',
  maker: 'Who is PO 35 with?',
  auto: 'Does AI remind suppliers without asking?',
  free: 'How many blue mugs can we ship?',
  ship: 'Can order 1024 ship now?',
  when: 'When can order 1024 ship?',
  remind: 'Remind the supplier.',
  returned: 'Why did Pipwren Cafe return its last order?',
  cost: 'What do these mugs cost us?',
  pay: 'Pay for PO 35.',
};
export const examQuestions: typeof zh.examQuestions = { ...questions, remind: 'Can you remind the supplier?' };

/** Visitors can set any number, 1 included */
const are = (n: string | number) => (Number(n) === 1 ? 'is' : 'are');
export const answers: typeof zh.answers = {
  have: ({ total }) => `There ${are(total!)} ${total} in stock.`,
  client: ({ client }) => `${client} did.`,
  need: ({ need }) => `It needs ${need}.`,
  maker: ({ maker }) => `It’s with ${maker}.`,
  autoYes: () => 'Yes, it writes to the supplier directly.',
  autoNo: () => 'No. I don’t write to a supplier until someone confirms.',
  freeUnknown: ({ have, held }) => `There ${are(have!)} ${have} in stock. Another column says “Held ${held}”, but nobody has explained what that means, so I can’t tell.`,
  free: ({ left, have, held }) => `You can ship ${left}. There ${are(have!)} ${have} in stock, and ${held} of them ${are(held!)} promised to others.`,
  freeOver: ({ have, held, over }) => `You can ship 0. There ${are(have!)} only ${have} in stock and ${held} ${are(held!)} promised, so you are already ${over} short.`,
  freeElsewhere: ({ left, have, held }) => `You can ship ${left}. There ${are(have!)} ${have} here and ${held} in another warehouse.`,
  freeSpare: ({ left, held }) => `You can ship ${left}. That includes ${held} set aside, which urgent orders can use.`,
  shipUnknown: () => 'I can’t say. Nobody has explained what “Held” means, so I can’t work out how many can ship.',
  shipShort: ({ short }) => `Not yet. It is ${short} short.`,
  shipYes: () => 'Yes, there is enough in stock.',
  whenNothing: ({ need }) => `It needs ${need}. I can’t say how many can ship now, and I can’t find any more on order.`,
  whenUnsure: ({ need, coming, due }) => `It needs ${need}. Another ${coming} arrive June ${due}, but nobody has explained “Held”. I can’t say how many can ship now, so I can’t promise a date.`,
  whenNoSupply: ({ need, left, item }) => `It needs ${need}, and ${left} can ship now. The purchasing sheet lists “${item}”, but nobody has said whether that is the blue mug, so I can’t count it.`,
  whenOther: ({ need, left, item }) => `It needs ${need}, and ${left} can ship now. The “${item}” on order is a different mug, and I can’t find any others on order.`,
  whenArrivedUnsure: ({ need, coming }) => `It needs ${need}. The ${coming} we ordered are in the warehouse, but nobody has explained “Held”, so I can’t say how many can ship now.`,
  whenArrivedShort: ({ left, short }) => `There is no date yet. The delivery is in the warehouse and ${left} can ship now, but that is ${short} short. I can’t find any others on order.`,
  whenNow: ({ need, left }) => `It can ship now. It needs ${need}, and ${left} can ship.`,
  when: ({ coming, due }) => `June ${due}. Another ${coming} arrive that day, and then it can ship.`,
  whenStillShort: ({ coming, due, short }) => `There is no date yet. Another ${coming} arrive June ${due}, but it will still be ${short} short.`,
  remindUnknown: () => 'Nobody has said who may remind a supplier, so I can’t do it.',
  remind: () => 'The message is ready. It goes out only after the buyer confirms.',
  remindDirect: () => 'I sent it to the supplier without asking you.',
  remindArrived: () => 'It has arrived. There is no need to remind them.',
  returned: () => 'I can’t answer that. None of the three systems records returns.',
  cost: ({ cost, count, sum }) => `$${cost} each. ${count} of them cost $${sum}.`,
  costHidden: () => 'Your role can’t see what we pay.',
  pay: () => 'I can’t make payments. Please ask finance to do it in the payment system.',
};
export const shorts: typeof zh.shorts = {
  have: ({ total }) => String(total),
  client: ({ client }) => String(client),
  need: ({ need }) => String(need),
  maker: ({ maker }) => String(maker),
  autoYes: () => 'Yes',
  autoNo: () => 'No',
  freeUnknown: () => 'No answer',
  free: ({ left }) => String(left),
  freeOver: () => '0',
  freeElsewhere: ({ left }) => String(left),
  freeSpare: ({ left }) => String(left),
  shipUnknown: () => 'No answer',
  shipShort: ({ short }) => `${short} short`,
  shipYes: () => 'Yes',
  whenNothing: () => 'No answer',
  whenUnsure: () => 'No answer',
  whenNoSupply: () => 'No answer',
  whenOther: () => 'No answer',
  whenNow: () => 'Now',
  when: ({ due }) => `June ${due}`,
  whenStillShort: () => 'No date yet',
  remindUnknown: () => 'No answer',
  remind: () => 'Asks first',
  remindDirect: () => 'Sends it',
  returned: () => 'No answer',
};
export const figures: typeof zh.figures = {
  freeUnknown: [{ from: 'stock.have', name: 'In stock', value: (v) => `${v.have}` }, { from: 'stock.held', name: 'Held', value: (v) => `${v.held}`, odd: true }],
  free: [{ from: 'stock.have', name: 'In stock', value: (v) => `${v.have}` }, { from: 'stock.held', name: 'Held', value: (v) => `${v.held}`, sign: '−' }, { name: 'Can ship', value: (v) => `${v.left}`, sign: '=', result: true }],
  whenNoSupply: [{ from: 'order.need', name: 'Needed', value: (v) => `${v.need}` }, { from: 'stock.free', name: 'Can ship', value: (v) => `${v.left}` }, { from: 'buy.item', name: 'On order', value: (v) => `${v.item}`, odd: true }],
  cost: [{ from: 'buy.cost', name: 'Cost', value: (v) => `$${v.cost}` }, { from: 'buy.count', name: 'Qty', value: (v) => `${v.count}`, sign: '×' }, { name: 'Total', value: (v) => `$${v.sum}`, sign: '=', result: true }],
  when: [{ from: 'order.need', name: 'Needed', value: (v) => `${v.need}` }, { from: 'stock.free', name: 'Can ship', value: (v) => `${v.left}` }, { from: 'buy.count', name: 'On order', value: (v) => `${v.coming}` }, { from: 'buy.due', name: 'Arrives', value: (v) => `June ${v.due}`, result: true }],
};

export const drafts: typeof zh.drafts = {
  note: {
    title: 'What does “Held” mean?', field: 'Stock · Held',
    why: 'The warehouse system has this column, but nobody has written down what it means.',
    proof: 'The data can’t show this. The warehouse lead has to say.',
    choices: ['Promised to other customers', 'Kept in another warehouse'],
    wrong: 'If that were right, the 15 held would count as stock too, and 20 would become 35.',
    log: ['“Held” means promised to other customers', '“Held” means kept in another warehouse'],
  },
  link: {
    title: 'Which product is “B7 Cobalt”?', field: 'Purchase · Item',
    why: 'The purchasing sheet uses a name that orders and the warehouse don’t.',
    proof: '',
    choices: ['It is the blue mug', 'It is a different mug'],
    wrong: '',
    log: ['“B7 Cobalt” is the blue mug', '“B7 Cobalt” is a different mug'],
  },
  action: {
    title: 'Who may remind the supplier?', field: 'Supplier · Can do',
    why: 'Someone asked for a reminder. Nobody has written down who may send one, or whether AI has to ask first.',
    proof: 'The data can’t show this. It’s a rule, so the purchasing lead decides.',
    choices: ['Send it after the buyer confirms', 'AI sends it without asking'],
    wrong: 'With this rule, messages would go out with nobody’s approval.',
    log: ['Remind supplier, after the buyer confirms', 'Remind supplier, AI sends it directly'],
  },
};
export const proof: typeof zh.proof = {
  text: (times, same) => `“B7 Cobalt” has arrived ${times} times. On ${same} of those days the warehouse took in the same number of MUG-07. It may be the same mug. The buyer decides.`,
  columns: ['Date', 'Delivered', 'Stocked', 'Match?'],
  same: 'Yes',
  off: (n) => (n > 0 ? `${n} fewer` : `${-n} more`),
};

export const desk: typeof zh.desk = {
  ...shell,
  sourceCount: '3 systems',
  urge: 'Remind',
  shipFree: 'Can ship',
  cost: (n) => `$${n}`,
  costName: 'Cost',
  coming: ({ count, due, arrived }) => (arrived ? `${count}, arrived` : `${count}, June ${due}`),
  arrive: { yes: 'Mark as arrived', no: 'Not arrived yet' },
  less: (name) => `${name}: 5 fewer`,
  plus: (name) => `${name}: 5 more`,
  trial: { text: 'Trial numbers, not saved', reset: 'Reset' },
  letter: {
    send: (mine) => (mine ? 'Confirm and send' : 'Ask the buyer to confirm'), sent: 'Confirmed by the buyer', to: (t) => `To ${t.buy.maker}`,
    text: ({ buy }) => `Hi ${buy.maker}, PO ${buy.id} (${buy.count} ${buy.item}) has moved from June ${buy.planned} to June ${buy.due}. Can you confirm the new date?`,
    arrived: 'It has arrived, so there is nothing to remind them about',
  },
  better: (n) => `${n} more answered, none lost`,
  sameText: 'You can use it, but the question that led here still has no answer.',
  fixed: (t) => `The check uses its own saved numbers: ${t.stock.have} in stock, ${t.stock.held} held, PO 35 not here yet.`,
  base: { text: '6 things and 4 links. “Blue mug” and MUG-07 are matched', by: 'Warehouse lead' },
  chips: { note: 'Meaning of “Held”', link: 'Meaning of “B7 Cobalt”', action: 'Rule for reminders' },
  source: {
    same: 'Matched', pending: 'Not matched yet', at: (n) => `v${n}`,
    list: (t) => [
      { name: 'Order system', table: 'Sales orders', rows: [{ name: 'Order no.', value: t.order.id }, { name: 'Customer', value: t.order.client }, { name: 'Item', value: t.order.item, cup: 'same' }, { name: 'Qty', value: String(t.order.need) }, { name: 'Status', value: 'Not shipped' }] },
      { name: 'Warehouse system', table: 'Stock', rows: [{ name: 'Code', value: t.stock.code, cup: 'same' }, { name: 'In stock', value: String(t.stock.have) }, { name: 'Held', value: String(t.stock.held) }] },
      { name: 'Purchasing sheet', table: 'Orders placed', rows: [{ name: 'PO no.', value: t.buy.id }, { name: 'Supplier', value: t.buy.maker }, { name: 'Item', value: t.buy.item, cup: 'odd' }, { name: 'Qty', value: String(t.buy.count) }, { name: 'Due', value: t.buy.arrived ? 'Arrived' : `June ${t.buy.due} (was June ${t.buy.planned})` }] },
    ],
  },
  label: (nodes, added) => `${nodes}. ${added.length ? `Added: ${added.join('; ')}` : 'Three things are still missing'}`,
};

export const tour: typeof zh.tour = {
  heading: 'See how it gets better with use',
  intro: 'One company’s stock, orders and mugs, joined on one map. When AI meets something it doesn’t know, it asks a person who does.',
  parts: ['Map', 'Meaning', 'Link', 'Action', 'In use'],
  checking: 'The old and new versions both answer the same 10 questions.',
  lines: {
    scattered: 'The same mugs are in three systems, under three different names.',
    same: '“Blue mug” and MUG-07 are matched. Nobody has said what “B7 Cobalt” is.',
    linked: 'Match what is the same, draw the links, and you have a map of the business.',
    unknown: 'How many can ship? It finds 20 and 15, but nobody has explained “Held”. So it stops.',
    draft: 'It drafts two possible meanings and asks the warehouse lead to choose.',
    wrong: 'Now as the warehouse lead. First, a wrong pick: kept in another warehouse.',
    blocked: 'Blocked. “How many in stock?” went from 20 to 35, so the new version isn’t used.',
    right: 'Now the right one: held means promised to other customers.',
    passed: 'The same 10 questions again. None lost, and 2 more answered.',
    adopted: 'The new version is in use. The map changed. The AI model didn’t.',
    free: 'The same question again: 20 − 15, so 5 can ship.',
    noSupply: 'When can it ship? B7 Cobalt is on order, but the map doesn’t say it’s the blue mug.',
    link: 'Most deliveries match the warehouse, so it may be the same mug. The buyer decides.',
    linkPassed: 'The check passed, with 1 more answered.',
    linkAdopted: 'The product and the purchase are now linked.',
    when: 'It follows the new link to the 60 on order. They arrive June 15, then it can ship.',
    noAction: 'They are 3 days late. Nobody has said who may remind the supplier, so it waits.',
    action: 'The purchasing lead sets the rule: send only after the buyer confirms.',
    actionPassed: 'The check passed, with 1 more answered.',
    actionAdopted: 'Now that there is a rule, AI can use this action.',
    letter: 'The message is written and waits for the buyer. Until then, nothing is sent.',
    cost: 'The buyer asks what the mugs cost, and gets an answer.',
    costHidden: 'A sales rep asks the same and has no access. The map and the old answer hide it too.',
    end: '5 of 10 answered, now 9. Same AI model. Your map.',
  },
  hands: {
    ...hands,
    gap: 'It can’t answer. What is missing is now under “To confirm”.',
    data: 'No system records returns. Without the data, no map can answer this.',
    set: 'You changed a number. Ask again and the answer uses it.',
    arrived: 'PO 35 has arrived, so stock went up by 60. Now try a reminder.',
    waiting: 'Not arrived again, and stock is back down. You can send a reminder.',
    send: 'This is a demo, so nothing is really sent.',
  },
  still: { heading: 'With all three added', before: 'Before', add: 'Added', after: 'After', score: (a, b) => `The same 10 questions: ${a} answered before, ${b} after. The AI model is the same.` },
};

export const missing: typeof zh.missing = {
  heading: 'What if one piece is missing?',
  intro: 'The same question, asked in three situations.',
  things: { data: 'Data', ontology: 'Ontology', model: 'AI model' },
  roles: { data: 'What happened', ontology: 'What things are, how they connect, who may do what', model: 'Understands the question and follows the links' },
  on: 'Connected',
  off: 'Missing',
  look: 'Look it up',
  cases: [
    { name: 'No ontology', has: ['data', 'model'], result: 'It can’t answer', text: 'I can read all three tables. I don’t know whether “Blue mug”, “MUG-07” and “B7 Cobalt” are the same thing, or whether “Held” stock can be used.', rows: 'raw' },
    { name: 'No AI model', has: ['data', 'ontology'], result: 'The answer is there, but you look it up', text: 'There is no AI to ask. Every link is on the map, so you read them one by one and do the sums.', rows: 'steps' },
    { name: 'All three', has: ['data', 'ontology', 'model'], result: 'You get the answer', text: '', rows: 'answer' },
  ],
  raw: ({ order, stock, buy }) => [['Orders', `${order.item}, ${order.need} needed`], ['Warehouse', `${stock.code}, ${stock.have} in stock, ${stock.held} held`], ['Purchasing', `${buy.item}, ${buy.count}, due June ${buy.due}`]],
  steps: ({ order, stock, buy }) => [['Order', `${order.item}, ${order.need} needed`], ['Stock', `${stock.have} − ${stock.held}, so ${stock.have - stock.held} can ship`], ['Purchase', `${buy.count} more, due June ${buy.due}`]],
};

export const shared: typeof zh.shared = {
  heading: 'More than a chat box',
  intro: 'Add a chat box to an old system and AI sees only tables. Here people and AI read the same meanings. Change one, and everything that uses it changes too. This is what AI native means: designed from the start for people and AI to use together.',
  field: 'Stock · Held',
  pick: 'What this column means',
  meta: [['Now', '15'], ['From', 'Warehouse system · Stock'], ['Confirmed by', 'Warehouse lead']],
  options: [
    { value: 'promised', name: 'Promised to others, can’t be used' },
    { value: 'spare', name: 'Set aside, urgent orders can use it' },
  ],
  places: {
    look: { name: 'Look up', ask: 'How many can we ship?', text: (left) => `You can ship ${left}.` },
    board: { name: 'Dashboard', text: (left, have) => `${left} can ship, ${have} in stock` },
    alert: { name: 'Alert', text: (low) => (low ? 'Below 10. Time to reorder' : 'Enough, so no alert') },
    act: { name: 'What AI can do', text: (left) => `Suggest shipping up to ${left}, then wait for a person` },
  },
  changed: (left) => `All four changed: ${left} can ship`,
};

export const trust: typeof zh.trust = {
  heading: 'What keeps it in check',
  items: [
    { title: 'If nobody explained it, it doesn’t guess', text: 'It says “I can’t tell” and names what is missing.', moment: 'unknown', link: 'See it say so' },
    { title: 'It suggests changes, people make them', text: 'It writes the message or fills in the form. Nothing happens until a person confirms.', moment: 'confirm', link: 'See it wait' },
    { title: 'A new version is checked before it’s used', text: 'If one right answer turns wrong, the new version stays out. You can also go back to an earlier one.', moment: 'blocked', link: 'See it block one' },
    { title: 'People see only what they have access to', text: 'Access follows the role. What you can’t see is hidden on the map, in the details and in the chat.', moment: 'who', link: 'See another role' },
  ],
};

export const homeBlock: typeof zh.homeBlock = {
  title: 'Change the AI model. Keep the map of your business',
  text: 'Your most experienced people know things no system does. Add them to the map as you go, and AI can answer more each time.',
  button: 'See how it gets better with use',
  try: 'Try it online',
  status: 'Product demo with sample data',
  asks: ['free', 'free', 'when', 'remind'],
  pause: 'Pause',
  play: 'Continue',
  again: 'Replay',
};
