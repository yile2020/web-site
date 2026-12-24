import type * as zh from '../data/questions';

export const questions: typeof zh.questions = [
  { id: 'pick', topic: 'Where to start', text: ['We want to use AI.', 'What should we try first?'], answer: 'Something repetitive and frequent, with a clear right answer, where a person can catch mistakes.', path: '/guides/first-ai-project/' },
  { id: 'talk', topic: 'Early days', text: ['We only have a rough idea.', 'Can we still talk?'], answer: 'Yes. Tell us how you do it now and where the time goes. That is enough.', path: '/cooperation/#vague-idea' },
  { id: 'list', topic: 'Requirements', text: ['How detailed should', 'our requirements be?'], answer: 'You don’t need a technical plan. Cover these ten points and a developer can give you an estimate.', path: '/guides/requirements-checklist/' },
  { id: 'range', topic: 'Small trial', text: ['What do we need', 'for a small trial?'], answer: 'Decide what counts as a pass, and when to stop, before you begin. Small samples swing a lot.', path: '/guides/ai-pilot/' },
  { id: 'cost', topic: 'Cost', text: ['What decides', 'the cost of a project?'], answer: 'Split it into five parts and write down what each one assumes. Then you can compare quotes.', path: '/guides/budget-estimate/' },
  { id: 'legacy', topic: 'Old systems', text: ['Can we keep using', 'our old system?'], answer: 'Yes. Find out what is there, back it up, connect the data, then replace parts one at a time.', path: '/scenarios/legacy-system/' },
  { id: 'rights', topic: 'Contract', text: ['Who owns', 'the source code?'], answer: 'Whoever the contract says. We agree on four separate things and write them down before work starts.', path: '/faq/#source-code' },
  { id: 'accept', topic: 'Sign-off', text: ['How do we know', 'it is really finished?'], answer: 'Write the tests before development starts. Check that someone else could take it over, too.', path: '/guides/acceptance-checklist/' },
];
