import type * as zh from '../data/contact';

export const contactPage: typeof zh.contactPage = {
  h1: ['Tell us how you work today.', 'We will tell you what we would change.'],
  points: [
    { icon: 'chat', text: 'A rough idea is enough' },
    { icon: 'check', text: 'We say so if we are not the right fit' },
    { icon: 'pen', text: 'Write in English or Chinese' },
  ],
  direct: 'Contact us directly',
  hint: 'Email is the easiest way to reach us from abroad.',
  qr: { alt: 'WeCom QR code', text: ['Scan with WeChat', 'to add us on WeCom.'] },
  next: 'What happens after you write',
  steps: [
    { title: 'We ask a few questions', text: 'Who uses it, how often, and what happens when it goes wrong.' },
    { title: 'We tell you if it is worth building', text: 'If an off-the-shelf product fits better, we will tell you to buy that instead.' },
    { title: 'We write down the scope', text: 'What is included, what is not, and how we both know it is finished. Nothing starts until we both agree.' },
  ],
};

export const formText: typeof zh.formText = {
  title: 'Send us a message',
  optional: 'optional',
  trial: { title: 'Request full access to the business ontology', text: 'To look around and ask questions, just use the trial account on the sign-in page. To try chasing invoices or changing business definitions, leave your contact details and we will send you a full account.', what: 'I’d like to try all of the business ontology.' },
  rows: [
    [
      { name: 'who', label: 'Name', error: 'Please enter your name', max: 50, autocomplete: 'name' },
      { name: 'how', label: 'Email', error: 'Please enter your email so we can reply', invalid: 'This email address doesn’t look right. Check it for typos', max: 100, placeholder: 'you@company.com', autocomplete: 'email' },
    ],
    [
      { name: 'org', label: 'Company', max: 100, autocomplete: 'organization' },
      { name: 'place', label: 'Country or region', max: 60, autocomplete: 'country-name' },
    ],
    [{ name: 'what', label: 'What do you need help with?', error: 'One sentence is enough', max: 1500, placeholder: 'For example: we get about a hundred packing slips a day. Two people type them into our system from photos, and we only find the typos at month end.' }],
  ],
  agree: {
    direct: 'I agree that Qihang Labs may use these details to reply to me about this request. They will be sent to and stored in China, using Feishu, a service based in China.',
    other: 'I agree that Qihang Labs may use these details to reply to me about this request.',
    link: ['See our', 'privacy policy'],
    error: 'Please tick the box before you send',
  },
  trap: 'Website',
  secret: 'Please do not send contracts, customer lists, passwords, ID numbers or anything confidential yet. If we need to see real data, we will agree on a safe way first.',
  failed: { title: 'Your message was not sent', text: 'Everything you typed is still here. Try again, or send it to us by email.', again: 'Try again', other: '' },
  mail: 'Send by email',
  copy: 'Copy message',
  back: 'Edit message',
  call: 'You can also call us: ',
  sent: { title: 'We have your message', text: 'Here is a copy of what you sent. We will reply by email.' },
  hand: {
    next: '',
    ready: 'Prepare email',
    note: '',
    open: '',
    title: { form: '', copy: 'Your message is ready. Send it to us by email' },
  },
  noScript: ['', '', ''],
  noScriptPrivacy: ['Please read our ', 'privacy policy', ' before you email us.'],
};

export const formStatus: typeof zh.formStatus = {
  send: 'Send message',
  sending: 'Sending',
  early: 'The page has only just opened. Wait a few seconds, then press “Send message” again.',
  copied: (email) => (email ? `Copied. Paste it into an email to ${email}.` : 'Copied.'),
  copyFailed: 'Your browser blocked copying. The text is selected, so you can copy it yourself.',
  copyHint: (email) => (email ? `Or copy the message and send it to ${email}.` : ''),
  opened: () => '',
};

export const message: typeof zh.message = {
  // 发到自己群里的消息，标题用中文：要带关键词「官网需求」，也一眼看出是英文站来的
  title: '官网需求（英文站）',
  names: { who: 'Name', how: 'Email', org: 'Company', place: 'Country or region', what: 'Message', source: 'Source', time: 'Sent (Shenzhen time)', id: 'Reference' },
  what: 'Message',
  sources: { 'fra-demo': 'Open-source demo site', ontology: 'Business ontology, access request' },
  empty: 'not given',
  colon: ': ',
  subject: 'Project inquiry',
  place: true,
};
