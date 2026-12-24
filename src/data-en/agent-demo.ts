import type * as zh from '../data/agent-demo';
import type { Draft, Order, Scene } from '../data/agent-demo';

export type { Draft, LogEntry, Order, Scene, Step } from '../data/agent-demo';

export const orders: Order[] = [
  { id: 'PO-1021', item: 'Filters', quantity: '40', person: 'Lena', state: 'In stock' },
  { id: 'PO-1022', item: 'Gaskets', quantity: '200', person: 'Omar', state: 'Not received' },
  { id: 'PO-1023', item: 'Pumps', quantity: '60', person: 'Lena', state: 'On its way' },
  { id: 'PO-1024', item: 'Belts', quantity: '40', person: 'Lena', state: 'On its way' },
];

const saved = 'Drafted, not saved yet';

function quantityChoice({ id, item, quantity }: Order) {
  return {
    label: `${id}: ${item.toLowerCase()}, ${quantity} now`,
    step: { kind: 'Edit', name: `Change the quantity on ${id}`, note: saved },
    draft: {
      rows: [[`Order ${id}`, item], ['Quantity', `${quantity} → 80`]],
      waiting: `asked the agent to change ${id}`,
      done: `changed ${id} to 80`,
      change: { order: id, field: 'quantity', value: '80' },
      ending: { title: 'Changed, and only this one', text: `${item} went from ${quantity} to 80. The other order was not touched.` },
    } satisfies Draft,
  };
}

export const scenes: [Scene & { draft: Draft }, ...Scene[]] = [
  {
    id: 'missing',
    name: 'Find what we missed',
    say: 'Is everything that arrived in the system? If not, draft the receipt for me.',
    steps: [
      { kind: 'Find', name: 'Look up purchase orders', note: '4 orders. 1 arrived but was never entered', log: { what: 'asked the agent for orders', result: 'Done' } },
      { kind: 'Check', name: 'Compare quantities', note: 'Gaskets: 200 ordered, 200 arrived' },
      { kind: 'Edit', name: 'Draft a stock receipt', note: saved },
    ],
    draft: {
      rows: [['New stock receipt', '200 gaskets'], ['Order PO-1022', 'Not received → In stock']],
      waiting: 'asked the agent for a receipt',
      done: 'received 200 gaskets',
      change: { order: 'PO-1022', field: 'state', value: 'In stock' },
      ending: { title: 'The gaskets are in stock', text: 'PO-1022 changed from “Not received” to “In stock”. The log shows that you confirmed it.' },
    },
    next: { id: 'price', label: 'Next: ask for something you can’t see' },
  },
  {
    id: 'price',
    name: 'Ask for prices',
    say: 'Send me the purchase prices for these orders.',
    steps: [
      { kind: 'Find', name: 'Search as Sam', note: 'The system returns only what Sam may see' },
      { kind: 'Stop', name: 'Prices: no access', note: 'The system says no, so the agent has nothing to show', hold: true, log: { what: 'asked the agent for prices', result: 'Refused', hold: true } },
    ],
    ending: { title: 'If you can’t see it, neither can the agent', text: 'It will not guess a number. It tells you that you don’t have access and who to ask: purchasing. The refusal is logged too.' },
    next: { id: 'unclear', label: 'Next: give it a vague request' },
  },
  {
    id: 'unclear',
    name: 'Ask something vague',
    say: 'Change Lena’s order to 80.',
    steps: [
      { kind: 'Find', name: 'Look up Lena’s orders', note: '3 orders. 1 is already in stock and can’t be changed', log: { what: 'asked the agent for orders', result: 'Done' } },
      { kind: 'Ask', name: 'That leaves 2. Which one do you mean?', note: 'When it isn’t sure, it asks. It does not guess', hold: true },
    ],
    choices: orders.filter(({ person, state }) => person === 'Lena' && state === 'On its way').map(quantityChoice),
    next: { id: 'missing', label: 'Back to the first request' },
  },
];

export const waitingResult = 'Waiting for you';
export const refused: typeof zh.refused = {
  result: 'You said no',
  ending: { title: 'OK, nothing was changed', text: 'The data is exactly as it was. Until you confirm, the agent does not touch it.' },
};
export const unchanged = 'No changes yet';

export const demoText: typeof zh.demoText = {
  user: 'Sam',
  says: 'You',
  plan: 'What will happen',
  no: 'Not now',
  yes: 'Confirm',
  changed: '1 change just now',
  confirmed: 'You confirmed',
  choose: 'Pick an order',
  comma: ', ',
  colon: ': ',
  semicolon: '; ',
  stop: '. ',
};
