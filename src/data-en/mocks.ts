import type * as zh from '../data/mocks';

export const alt: typeof zh.alt = {
  'customer-service': 'Demonstration: a customer question comes in, AI drafts a reply and shows its source, and a person edits or approves it before it is sent',
  'document-entry': 'Demonstration: the original packing slip on the left, the fields read from it on the right, with one unclear field marked for checking',
  'legacy-system': 'Demonstration: the old and new systems exchange data through a bridge, with matched IDs, a daily comparison and an alert if the link drops',
  'contract-review': 'Demonstration: a contract compared with a checklist, showing which clauses are present, missing or changed',
  'approval-flow': 'Demonstration: a request passes through a manager and finance, and you can see where it is now',
  inventory: 'Demonstration: a phone scans a shelf label and records the delivery, with every change linked to a document',
  'report-automation': 'Demonstration: a report that updates itself every day, where clicking a total opens the original records',
  'device-data': 'Demonstration: a machine temperature chart; readings taken while the network was down are stored on site and sent later',
  'multi-system': 'Demonstration: the online store, warehouse and finance systems are compared automatically every day',
};

export const legacy: typeof zh.legacy = { old: ['Old system', 'Still in use'], link: 'Bridge', next: ['New system', 'Step by step'], chips: ['Matched IDs', 'Daily compare', 'Link alerts'] };
export const report: typeof zh.report = { title: 'This month', state: 'Updated today', row: 'Click a total to see the records', open: 'Open' };
export const device: typeof zh.device = { title: 'Machine temperature', state: 'Read only', row: 'Offline readings kept on site', sent: 'Sent later' };
export const multi: typeof zh.multi = { title: 'Daily check', systems: ['Store', 'Warehouse', 'Finance'], same: ['Orders and shipments', 'Match'], differ: ['Shipments and payments', 'Check this'] };

export const approval: typeof zh.approval = {
  title: 'Request', state: 'In review',
  form: ['From', 'For', 'File'],
  steps: [['Sent', 'Done'], ['Manager', 'Approved'], ['Finance', 'In review'], ['Filed', 'Waiting']],
  extra: '+1 step', condition: 'Amount?',
  foot: 'With finance. Reminder if late', back: 'Return', agree: 'Approve',
};
export const contract: typeof zh.contract = {
  title: 'Contract review', page: 'CONTRACT',
  parts: ['Payment', 'Clause missing here', 'Acceptance', 'Disputes'], sides: ['Client', 'Supplier'],
  checks: [
    { name: 'Payment terms', note: 'Found in the contract', result: 'Present', ok: true },
    { name: 'Late fee', note: 'Not in this contract', result: 'Missing' },
    { name: 'Acceptance', note: 'One part was changed', result: 'Changed' },
    { name: 'Disputes', note: 'Found in the contract', result: 'Present', ok: true },
  ],
};
export const service: typeof zh.service = {
  title: 'Question', state: 'AI drafts, you send',
  question: 'Do the old parts fit the new model?',
  draft: 'AI draft', wait: 'Not sent',
  answer: ['Yes. Before you swap them, ', 'check the connector size', '.'],
  edit: 'Edit', send: 'Approve and send',
  source: 'Source', book: 'Product manual', part: 'Changing parts',
};
export const entry: typeof zh.entry = {
  title: 'Paperwork entry', state: '1 to check', paper: 'PACKING SLIP',
  names: ['Client', 'Item', 'Qty', 'Due'],
  sign: 'Signed', seal: 'Received', unclear: 'Unclear, check it', original: 'Original', save: 'Check and save',
};
export const stock: typeof zh.stock = { place: 'Shelf', read: 'Scanned', title: 'Stock in and out', switch: ['In', 'Out'], scanned: 'Scanned', slip: ['Document', 'Linked'], person: 'Done by', note: 'Every change has a document' };
