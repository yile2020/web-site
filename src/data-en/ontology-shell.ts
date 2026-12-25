import type * as zh from '../data/ontology-shell';

export const style: typeof zh.style = {
  list: ', ', comma: ', ', stop: '. ', semi: '; ', colon: ': ',
  same: '=', differ: '≠', unsure: '?', plus: '+',
  paren: (text) => ` (${text})`,
  day: (n) => `June ${n}`,
  /** A number stays on the same line as the word it belongs to */
  tie: /\b(June|PO|order) (?=\d)/g,
  /** Break only where a space follows, so $2.10 stays whole */
  phrase: /(?:[^,.;:]|[,.;:](?!\s|$))+[,.;:]?\s*/g,
  clock: 'en-GB',
};

export const shell: typeof zh.shell = {
  name: 'Ontology',
  who: 'Viewing as',
  version: (n) => `v${n}`,
  states: { ready: 'In use', todo: (n) => `${n} to confirm`, checking: 'Checking' },
  tabs: { map: 'Map', chat: 'Chat', todo: 'To confirm', log: 'History' },
  views: { map: 'Business map', source: 'Source tables' },
  counts: (nodes, lines) => `${nodes} things, ${lines} links`,
  mapLabel: 'Business map. Select anything to see its details',
  columns: { name: 'Field', kind: 'Type', value: 'Now', note: 'Meaning', from: 'From', by: 'Confirmed by', since: 'Since' },
  kinds: [[/^(Qty|In stock|Held|Can ship|Amount|Unit price|To ship|On order|Cost|Price|Quotes|Per box)$/, 'Number'], [/no\.$|^Code$/, 'ID'], [/^(Due|Arrives|Closes|Needed by|Starts|Last count|Shipped on|Received on|Pay by)$/, 'Date'], [/^Can do$/, 'Action'], [/^Status$/, 'Status'], [/^(For |Holds)/, 'Link'], [/./, 'Text']],
  action: 'Action',
  fields: (n) => `${n} fields`,
  unknown: 'No meaning yet',
  noAction: 'Not set',
  noValue: 'Not shown here',
  hidden: 'No access',
  ties: 'Linked to',
  toDraft: 'Confirm it',
  redraft: 'Change',
  close: 'Close',
  tiers: { free: 'AI can do this', ask: 'AI asks first', never: 'Not for AI' },
  chat: {
    you: 'You', ai: 'AI', by: (n, trial) => `Answered from v${n}${trial ? ', with trial numbers' : ''}`,
    basis: 'Sources', gap: (field) => `Missing: ${field}`, open: 'Confirm it',
    ask: 'Try asking', more: (n) => `All ${n} questions`, less: 'Show fewer',
    now: (who) => `Now viewing as: ${who}`, sealed: 'This answer includes a price. This role can’t see prices.',
  },
  todo: {
    empty: 'Nothing to confirm', emptyText: 'When AI can’t answer, it drafts what is missing and puts it here.',
    by: 'Drafted by AI', held: 'On hold', field: 'Field', affects: 'Can’t answer', none: 'None', who: 'Who decides', choose: 'Pick one',
    proof: 'Sources', unfold: 'Show', fold: 'Hide',
    confirm: (who, mine) => (mine ? `Confirm as ${who.toLowerCase()}` : `Ask the ${who.toLowerCase()}`), hold: 'Not yet', holding: 'On hold, so it doesn’t count. AI still says it doesn’t know.',
    table: 'Check results', question: 'Question', old: (n) => `v${n}`, fresh: 'New', all: (n) => `${n} questions, old and new`,
    worse: 'Not used: 1 answer got worse', worseText: (q, was, now) => `“${q}” The answer was “${was}”. The new version says “${now}”. `,
    same: 'Nothing got worse, and nothing new was answered',
    retry: 'Pick again', adopt: (n) => `Use v${n}`, done: (n) => `v${n} is in use`, again: 'Ask again',
    marks: { right: 'right', wrong: 'wrong', blank: 'no answer' },
  },
  log: {
    now: 'In use', back: 'Rolled back', add: 'Added', by: (who) => `Confirmed by the ${who.toLowerCase()}. `,
    check: (from, to) => (from === to ? `Checked: nothing got worse, still ${to} right` : `Checked: ${from} right before, ${to} now, none lost`), baseCheck: (n) => `Checked: ${n} right`,
    rollback: (n) => `Go back to v${n}`, older: (n) => `v1 to v${n} are archived`,
  },
};

export const player: typeof zh.player = {
  scenes: { cups: 'Can this order ship?', bids: 'Which box supplier?' },
  pick: 'Pick an example',
  hash: 'purchasing',
  next: ['See another', ': choosing a supplier'],
  note: 'Product demo with sample data.',
  buttons: { play: 'Play', pause: 'Pause', back: 'Back', next: 'Next', restart: 'Replay', resume: 'Resume' },
  yours: 'Your turn',
  failed: 'It didn’t load. Please try again.',
  bar: 'Playback',
};
export const hands: typeof zh.hands = {
  ready: 'Select anything on the map, or pick a question under the chat.',
  ask: 'This answer uses the current version. Select “Sources” to see its path.',
  denied: 'Access follows the role. The map and the details hide it too.',
  never: 'AI can’t do this one. It only tells you who can.',
  draft: 'Pick one and confirm. If it’s wrong, the check will catch it.',
  hold: 'Not confirmed, so nothing changes. AI still says it doesn’t know.',
  worse: 'An answer got worse, so the new version is blocked. Pick again.',
  better: 'Nothing got worse. You can use the new version.',
  same: 'Nothing got worse. You can use it, or pick again.',
  adopt: 'It’s in use now. Ask again and see what changes.',
  rollback: 'Back to the last version. Ask again and the answer changes.',
  who: 'You switched roles. Ask the same thing and compare.',
};
