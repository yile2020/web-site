/** 中文版在 data/ontology-guide.ts。样机界面是中文的，用英文提问它答不了，
    所以要打进去的问题保留中文原句（q），旁边给英文意思（means）。npm run check 只放过这几句中文 */
import type * as zh from '../data/ontology-guide';

export const guide: typeof zh.guide = {
  title: 'How to use the live demo',
  pageTitle: 'Business ontology live demo: user guide',
  description: 'How to sign in to the business ontology live demo, what to ask, how to read the reconciliation and what each role sees. Product demo with sample data.',
  lead: 'Follow these steps to see what it can do. The demo’s screens are in Chinese for now. Product demo with sample data.',
  crumb: 'Business ontology',
  back: 'Back to the business ontology',
  enter: {
    title: 'Sign in',
    steps: [
      'Open the sign-in page of the live demo.',
      'The page has a trial account. Press the button that fills it in.',
      'Type the characters from the picture and press the large sign-in button.',
    ],
  },
  ask: {
    title: 'Try these questions first',
    text: 'Choose the second item in the left menu (questions). The demo does not understand English yet, so copy the Chinese sentence and paste it in.',
    questions: [
      { q: '上个月各区域发货销售额分别是多少？', means: 'What were shipped sales for each region last month?', a: 'A figure for each of the four regions and the total, with a chart and a table.' },
      { q: '现在有多少张发货单还没开票，一共多少钱？', means: 'How many delivery notes are not invoiced yet, and for how much?', a: 'The number of delivery notes and the amount. You can open the list behind each.' },
      { q: '各种退货原因分别退了多少件？', means: 'How many items were returned, by reason?', a: 'Quantities for quality problems, transport damage, wrong items and over-ordering.' },
      { q: '哪些客户超过 30 天没下单？', means: 'Which customers have not ordered for more than 30 days?', a: 'The names of the customers with no order in the last 30 days.' },
      { q: '上个月利润是多少？', means: 'What was the profit last month?', a: 'It cannot answer this one. It says that purchase costs and expenses are missing, and does not make up a number.' },
    ],
    note: 'When an answer gives figures, two lines below it open to show how they were calculated and what was looked up.',
    shots: [
      { id: 'answer', alt: 'The answer on shipped sales by region: total, bar chart and table. Screen in Chinese' },
      { id: 'cannot', alt: 'The answer on profit: it cannot answer yet because cost and expense data is missing. Screen in Chinese' },
    ],
  },
  recon: {
    title: 'Read the reconciliation',
    text: 'Choose the third item in the left menu. It checks each delivery note against the invoices from finance and sorts the results into five groups, shown left to right:',
    kinds: [
      { name: 'Matched', text: 'The shipment and the invoice amounts agree.' },
      { name: 'Different amount', text: 'Both documents exist, but the amounts differ.' },
      { name: 'In the ERP only', text: 'The goods shipped, but there is no invoice. After 30 days it shows how many days overdue.' },
      { name: 'In finance only', text: 'There is an invoice with no matching delivery note, for example because the customer name is written differently.' },
      { name: 'Invoiced twice', text: 'The same goods were invoiced more than once for the same amount.' },
    ],
    open: 'Click a customer name in the table. A panel opens with the delivery note and the invoice as they were recorded.',
    shots: [
      { id: 'recon-kinds', alt: 'The number of records in each of the five groups. Screen in Chinese' },
      { id: 'recon-list', alt: 'First rows of the differences: customer, delivery note, amount due, amount invoiced, gap and days overdue. Screen in Chinese' },
      { id: 'detail', alt: 'One difference opened: amounts, the delivery note and no matching invoice. Screen in Chinese' },
    ],
  },
  roles: {
    title: 'Each role sees something different',
    text: 'The data is the same, but people only see what they should. The trial account sees what the owner sees. To switch between the other roles yourself, you need a full account.',
    list: [
      { id: 'home-boss', name: 'Business owner', text: 'All regions, with quantities and amounts.' },
      { id: 'home-east', name: 'East region sales manager', text: 'Only the East region. A question about all regions is answered for the East only.' },
      { id: 'home-warehouse', name: 'Warehouse manager', text: 'Quantities and stock, but no money. Ask about sales and it says this account cannot see amounts.' },
    ],
    alt: (name) => `Home screen for the ${name.toLowerCase()}: the menu and the top figures. Screen in Chinese`,
  },
  limits: {
    title: 'What the trial account can do',
    can: { title: 'You can', items: ['View the home, reconciliation and business definition screens', 'Ask questions', 'Open the source documents'] },
    cannot: { title: 'You cannot', items: ['Chase invoices, assign people or close differences', 'Upload files', 'Change business definitions'] },
    more: 'To try everything, leave your contact details and we will send you a full account.',
    button: 'Request access',
  },
  notes: {
    title: 'Please note',
    items: [
      'It holds sample data, dated up to 24 December 2026. “This month” means December 2026.',
      'Do not type real customer, staff or company information.',
      'Your questions are processed by an AI model. Questions asked with the trial account are kept for no more than one day.',
    ],
  },
};
