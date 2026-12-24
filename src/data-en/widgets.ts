import type * as zh from '../data/widgets';

export const agentFlow: typeof zh.agentFlow = {
  h2: ['Let an AI agent do the work.', 'You make the call.'],
  intro: 'A chatbot can only talk. An agent can look things up in your systems, fill in forms and start a process. ',
  live: 'Try this one: pick a request and watch what it does. When it wants to change data, you decide.',
  still: 'When it wants to change data, you decide.',
  avatar: 'S',
  who: 'You are Sam, who runs the warehouse',
  can: 'Can see purchase orders and receive stock. Can’t see prices',
  pick: 'Pick a request to try',
  orders: 'Purchase orders in the system',
  columns: ['Order', 'Item', 'Qty', 'Buyer', 'Status'],
  log: 'Activity log',
  logNote: 'Who did what, and the result',
  note: 'This is a scripted demo with sample data. It does not call a real AI, and nothing you do is saved.',
  ask: 'What could it do for us?',
  real: 'See a real project',
};

export const process: typeof zh.process = {
  talk: { title: '1. Talk', text: 'Understand the problem and decide if it is worth solving.', art: ['How you do it now', 'Where it gets stuck', 'Who it affects'], result: 'Worth doing?' },
  trial: { title: '2. Small trial', text: 'Test it on your real examples. Look at the results, then decide whether to go on.', art: ['Correct', 'Wrong: find out why', 'Not in the files'] },
  build: { title: '3. Build', text: 'We build what we agreed. You can check progress at any time.', art: ['Scope agreed', 'Part 1 ready to try', 'Part 2 in progress', 'Full test'] },
  check: { title: '4. Test', text: 'Go through the list we wrote at the start, line by line.', art: ['Run a real order through it', 'Check each person’s access', 'Restore a backup'], passed: 'Passed', skipped: 'Not yet' },
  keep: { title: '5. Look after it', text: 'Fix problems, ship updates, answer questions.', tag: null, todo: 'How long support lasts, how fast we respond and what it costs are written into the contract before work starts.' },
};

export const agentJobs: typeof zh.agentJobs = {
  title: 'Where an agent can help',
  text: 'Start with one role and one task. Agree in advance which steps need a person to say yes.',
  more: 'See this use case',
  jobs: [
    { title: 'Purchasing: catch duplicates', text: 'When someone requests a new part, the agent finds similar parts you already stock. If your team works in two languages, it fills in the name and spec in both. The requester checks it, then the approver reviews the whole form once.', tags: ['Duplicate check', 'Translation', 'A person approves'] },
    { title: 'Support: pass on what it can’t answer', text: 'The agent finds the answer in your help pages and shows where it came from. If it can’t, it opens a ticket for a person, and the fix goes back into the help pages.', tags: ['Knowledge base', 'Shows sources', 'Opens tickets'], path: '/scenarios/customer-service/' },
    { title: 'Engineering: check before release', text: 'The agent reads the code changes and database scripts first and lists the risks. Scripts are tried and rolled back. The person in charge decides whether to ship.', tags: ['Code review', 'Script dry run', 'A person approves'] },
    { title: 'Management: ask once, check several systems', text: 'Ask “Has this customer’s order shipped?” The agent checks orders and shipping, gives one answer and lists where the data came from.', tags: ['Across systems', 'Read only', 'Follows permissions'], path: '/scenarios/multi-system/' },
  ],
};

export const agentNews: typeof zh.agentNews = {
  title: 'AI agents got shared standards this year',
  text: 'Two changes that affect how an agent should be built now.',
  news: [
    {
      date: '2026-07-28', day: 'July 28, 2026',
      title: 'A new version of MCP',
      text: 'MCP is the open protocol that lets AI tools connect to other systems. The new version is simpler to run on ordinary servers and stricter about who may do what.',
      label: 'What it means for you', point: 'Connect your system through an open protocol, and changing the model or the AI tool later takes less rework.',
      link: { name: 'MCP release notes', url: 'https://blog.modelcontextprotocol.io/posts/2026-07-28/' },
    },
    {
      date: '2026-10-22', day: 'October 22, 2026',
      title: 'Agent Skills became a shared standard',
      text: 'Agent Skills puts the steps of a task into a file that an agent can follow. The standard is now looked after by the Agentic AI Foundation, part of the Linux Foundation.',
      label: 'What it means for you', point: 'The way your most experienced people do a job can be written down as a skill. Your company owns it, and it is not tied to one AI vendor.',
      link: { name: 'Foundation announcement', url: 'https://aaif.io/blog/agent-skills-sharing-team-expertise-across-ai-agents' },
    },
  ],
};

export const openSource: typeof zh.openSource = {
  kind: 'Open source',
  intro: 'An open-source project maintained by members of our team: a ready-made admin system you can use and build on, under the MIT license.',
  facts: { stars: 'stars', license: 'license', languages: 'Python, TypeScript' },
  read: 'About the project',
  demo: 'Open the demo',
  window: 'Real screens',
  tabs: 'A few features',
  ai: { title: 'AI gets your permissions, no more', text: 'An AI tool can only do what the signed-in person is allowed to do. Any change to data needs that person’s click.', steps: ['AI proposes', 'See what will change', 'You confirm', 'Done and logged'] },
  apps: { title: 'Three apps, one codebase', text: 'Web, desktop and mobile live in the same repository. The mobile app is not released yet.', names: ['Web', 'Desktop', 'Mobile'] },
};

export const caseScreens: typeof zh.caseScreens = {
  agent: {
    title: 'AI wants to change data', badge: 'Needs your OK', button: 'Confirm', hint: 'Nothing happens until you confirm',
    rows: [
      { name: 'Task', value: 'Change department head' },
      { name: 'Change', value: 'QA team: Sam → Dana' },
      { name: 'Acting as', value: 'The signed-in person' },
      { name: 'Confirm link', value: '5 minutes, single use' },
    ],
  },
  power: { title: 'Substation diagram', cover: 'Editable', badge: 'Arranged by AI', buttons: ['Arrange again', 'Edit by hand'] },
  essay: { cover: ['Essay scoring', 'Done'], title: 'Exam statistics', badge: 'Ready in advance', buttons: ['One essay', 'Everyone'], people: { name: 'Students', value: 'Over 10,000' }, bars: ['Content', 'Structure', 'Language'] },
  platform: { title: 'Business platform', badge: '8 systems', systems: ['Warehouse', 'Customers', 'Production'], open: { name: 'Open now', value: 'Warehouse' }, shared: { name: 'Shared parts', value: 'More than 15' } },
  community: { title: 'Community overview', badge: '3D' },
};

export const widgets: typeof zh.widgets = {
  pick: {
    head: ['Start here', 'Leave for later'],
    rows: [
      ['How often?', 'Many times a day', 'Once or twice a month'],
      ['Is there a right answer?', 'An expert can tell at a glance', 'Everyone gives a different answer'],
      ['What if it is wrong?', 'Someone checks and fixes it', 'Nobody checks'],
      ['Is it written down?', 'Yes, in files you have', 'It is all in one person’s head'],
    ],
  },
  talk: { now: 'How we do it now', slow: 'Where the time goes', note: 'After we talk, you get a straight answer', answers: ['Worth doing. Let’s go on', 'Buy an existing product', 'Not worth it yet'] },
  list: [
    { name: 'Purpose' }, { name: 'Who uses it', key: true }, { name: 'How it works today', key: true }, { name: 'Must-haves for version one', key: true }, { name: 'Later' },
    { name: 'Systems to connect' }, { name: 'Data' }, { name: 'Permissions' }, { name: 'What “done” means', key: true }, { name: 'Time and budget' },
  ],
  range: { note: 'Say the AI got 90% right in your test. Its real accuracy is probably in this range', count: (n) => `${n} tests`, span: (low, high) => `${low}% to ${high}%` },
  cost: {
    head: ['Part', 'What people forget'],
    rows: [
      ['Development', 'Permissions, logs, export, printing'],
      ['Data cleanup', 'Your own people’s time to check it'],
      ['Integrations', 'The other vendor may charge for access'],
      ['Rollout and training', 'Running old and new side by side'],
      ['Every year after', 'Year one is not the whole cost'],
    ],
  },
  legacy: {
    steps: ['Find out what is there', 'Back up, and test the backup', 'Connect the data first', 'Replace one part at a time'],
    parts: [['Links', ', connected'], ['Search', ', replaced'], ['Reports', ', being replaced'], ['Orders', ', not yet']],
    note: ['Start at the edges.', 'Leave the core for last, and compare old with new.'],
  },
  rights: {
    rows: [
      ['code', 'The code', 'Do you get a copy?'],
      ['shield', 'Copyright', 'Who can copy, change or sell it?'],
      ['pen', 'License', 'Can you change it, or hire others to?'],
      ['table', 'Your data', 'Can you export it if you leave?'],
    ],
    warn: 'Having the code is not the same as owning it. Put all four in the contract',
  },
  accept: [
    ['Features', 'Run real work through every step'],
    ['Speed', 'Test with your real number of users and records'],
    ['Security and backup', 'Actually restore a backup once'],
    ['Handover', 'If the contract includes source code, rebuild it from the documents'],
  ],
};
export const questionDeck: typeof zh.questionDeck = { title: 'Wondering about any of these?', text: 'Each card has the short answer, and opens the long one.', faq: 'FAQ', go: 'Read more', prev: 'Previous question', next: 'Next question' };
export const deckStatus: typeof zh.deckStatus = (n, all, title) => `Question ${n} of ${all}: ${title}`;
