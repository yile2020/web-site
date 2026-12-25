import type * as zh from '../data/pages';

export const services: typeof zh.services = {
  title: 'Services',
  pageTitle: 'AI, custom software, integration and data services',
  heading: 'What we build',
  description: 'What Qihang Labs builds: AI applications, business software, apps, integrations and data tools. Each page says when it fits, how we work and what you get.',
  lead: 'Take one of these on its own, or combine a few in one project. If your problem is not on the list, ask anyway.',
  list: 'All services',
  more: 'How it works',
};

export const scenarios: typeof zh.scenarios = {
  title: 'Use cases',
  pageTitle: 'Use cases: support, paperwork, approvals, stock and more',
  heading: 'Problems we hear a lot, and how we fix them',
  description: 'Nine everyday business problems and how to fix them: support questions, paperwork, contracts, approvals, stock, reports, machine data, and systems that do not talk.',
  lead: 'Each one shows what goes wrong today, what changes, and how you check that it works. Client systems are confidential, so the screens here are demonstrations.',
  list: 'All use cases',
  tag: 'Use case',
  who: 'Who it’s for: ',
  trouble: 'The problem',
  solve: 'How we fix it',
  rows: ['Problem', 'Approach', 'You get', 'How we test it'],
};
export const story: typeof zh.story = {
  compare: 'Before and after',
  before: 'Before',
  after: 'After',
  fit: 'Is this for you?',
  yes: 'A good fit if',
  no: 'Probably not if',
  prepare: 'What we need from you',
  details: 'The details',
};

export const related: typeof zh.related = {
  services: 'Related services',
  scenarioServices: 'Related services',
  scenarios: 'Related use cases',
  cases: 'Related projects',
  source: 'Open source',
  guides: 'Related guides',
  otherGuides: 'More guides',
};

export const projects: typeof zh.projects = {
  title: 'Projects',
  pageTitle: 'Projects: AI agents, power, education, industry, community',
  description: 'Five projects led by core members of our team: an AI agent inside an admin system, substation diagrams, essay scoring, one door to eight systems, and a residential community.',
  lead: 'Led by core members of our team. Each one covers what made it hard, how it was solved and what was delivered.',
  covers: 'Covers are illustrations, not screenshots of the real systems',
  source: 'See what it can do',
  closing: { title: 'Nothing here looks like your project?', text: 'A different industry is fine. Tell us how you work today and where the time goes, and we will tell you what carries over.', button: 'Tell us about your project' },
};
export const caseText: typeof zh.caseText = {
  code: 'View the source',
  others: 'See other projects',
  screens: 'Screens on this page are illustrations, not screenshots of the real system',
  common: 'The usual way',
  ours: 'What this project did',
  methods: 'Four decisions that mattered',
  asks: { title: 'Does any of this sound familiar?', text: 'If one of these is your problem, the approach is worth borrowing.' },
  delivered: 'What was delivered',
  idea: { note: 'This is a suggestion from us. It was not part of the project.', badge: 'Idea' },
};

export const guides: typeof zh.guides = {
  title: 'Guides',
  pageTitle: 'Guides: what to know before you build software or AI',
  heading: 'Read these before you start a project',
  description: 'Six short guides for companies planning an AI or custom software project: picking the first project, running a pilot, requirements, budget, choosing a developer and testing.',
  lead: 'Each guide starts with the answer and links its sources. They are useful even if you hire someone else.',
  read: 'Read the guide',
  conclusion: 'The short answer',
  author: 'Qihang Labs team',
  published: 'Published',
};

export const labs: typeof zh.labs = {
  title: 'Experiments',
  pageTitle: 'Experiments: ideas we test on our own time',
  heading: 'Ideas we test on our own time',
  description: 'Experiments Qihang Labs runs on its own: what we want to find out, how we will test it and how far along it is. They are not client projects or finished products.',
  lead: 'Each experiment says what we want to find out, how we will test it and how far along it is. If one fails, we will write that down too. None of them are client projects or finished products.',
  list: 'All experiments',
  questions: (count) => (count === 3 ? 'Three questions we want to answer' : 'Questions we want to answer'),
  method: 'How we will test it',
  progress: 'Where it stands',
  asks: 'What we want to find out',
  more: 'See how we will test it',
  entry: { name: 'Experiments', text: ': ideas we test on our own time', status: (title, status) => `${title} (${status.toLowerCase()})`, go: 'Read the plan' },
  start: 'Planning',
  here: 'We are here',
  done: 'Done',
  reached: 'Done. We are here',
  todo: 'Not started',
};

export const about: typeof zh.about = {
  projects: 'See our projects',
  company: 'Company details',
  facts: { legalName: 'Legal name', name: 'Known as', englishName: 'English name', city: 'Based in', scope: 'What we do' },
  us: 'We do',
  you: 'You do',
  count: (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n),
};

export const cooperation: typeof zh.cooperation = {
  situations: 'Where are you starting from?',
  note: 'Whichever it is, we start from the problem and stay until people use the system. Where the work happens is agreed for each project.',
  process: { title: 'Five steps', text: 'You know what happens at each step, and what you will see at the end of it, before the step begins.' },
  faq: { title: 'Questions about working with us', text: 'Anything that depends on your project is written into the contract before work starts.', link: 'Read all the questions', ids: ['vague-idea', 'where', 'language', 'contract', 'our-effort', 'pricing', 'source-code', 'changes', 'sharing-data'] },
};

export const notFound: typeof zh.notFound = {
  title: 'Page not found - Qihang Labs',
  description: 'This address does not exist. Go back to the home page or pick a section.',
  h1: 'We can’t find that page',
  text: 'The address may be mistyped, or the page may have moved. Try one of these.',
  home: 'Go to the home page',
};
