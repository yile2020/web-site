/** 采购询价那个例子接到工作台上，点了才下载：状态、脚本、画面、讲解，和只有它才有的几个按钮 */
import { bidsWords as words, tables } from '#data/ontology-bids';
import { act, begin, type State } from '../../lib/ontology/bids/desk';
import type { RfqId } from '../../lib/ontology/bids/rules';
import { beats, canonical, moments, parts, play, ready, resume } from '../../lib/ontology/bids/tour';
import * as view from '../../lib/ontology/bids/view';
import type { Example, Move } from './stage';

export const bids = {
  begin: () => begin(tables),
  act,
  tour: { beats, parts, moments, play, ready, resume, canonical: (i: number, time: string) => canonical(tables, i, time) },
  words,
  view,
  click({ do: what, n, id, slot, by, time }: DOMStringMap, { tables: { rfqs } }: State): Move | undefined {
    const rfq = rfqs[id as RfqId];
    switch (what) {
      case 'unseal': return { action: { do: 'unseal', key: Number(n), time }, motion: 'unseal', hint: 'opened', spoken: () => words.hands.opened };
      case 'award': return { action: { do: 'award', id, slot: Number(slot), time }, motion: 'award', hint: 'awarded', focus: '.tab.log', spoken: () => words.hands.awarded };
      case 'become': return { action: { do: 'who', who: 'buyer' }, hint: 'who', focus: '.talk [data-do=award]' };
      case 'due': return { action: { do: 'due', id, value: rfq.due + Number(by) }, hint: 'due' };
      case 'quote': { const on = !!rfq.quotes[Number(slot)]!.off; return { action: { do: 'quote', id, slot: Number(slot), on }, hint: on ? 'restored' : 'quote' }; }
      case 'reset': return { action: { do: 'reset' }, hint: 'ready', focus: '.detail [data-do]' };
      default: return undefined;
    }
  },
  change: ({ name, dataset, value, checked }: HTMLInputElement): Move | undefined =>
    (name === 'tick' ? { action: { do: 'tick', key: Number(dataset.n), id: value, on: checked }, hint: 'tick' } : undefined),
  target({ do: what, slot }: { do: string; slot?: number }) {
    return what === 'unseal' ? '[data-entry]:last-child [data-do=unseal]' : what === 'award' ? `[data-entry]:last-child [data-do=award][data-slot="${slot}"]` : undefined;
  },
  makers: () => import('./bids-motion').then(({ makers }) => makers),
} as unknown as Example;
