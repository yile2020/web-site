/** 水杯那个例子接到工作台上：状态、脚本、画面、讲解，和只有它才有的几个按钮 */
import { tables, tour as words } from '#data/ontology-demo';
import { act, begin, type State } from '../../lib/ontology/desk';
import { beats, canonical, moments, parts, play, ready, resume } from '../../lib/ontology/tour';
import * as view from '../../lib/ontology/view';
import type { Example, Move } from './stage';

type Field = 'have' | 'held';
const set = (field: string, value: number): Move => ({ action: { do: 'set', field, value }, hint: 'set' });

// 工作台按「随便哪个例子」来接，这里的类型窄一些，统一在这一处放宽
export const cups = {
  begin: () => begin(tables),
  act,
  tour: { beats, parts, moments, play, ready, resume, canonical: (i: number, time: string) => canonical(tables, i, time) },
  words,
  view,
  click({ do: what, field, n }: DOMStringMap, { tables: { stock, buy } }: State): Move | undefined {
    switch (what) {
      case 'send': return { action: { do: 'send', key: Number(n) }, hint: 'send' };
      case 'less': case 'plus': return set(field!, stock[field as Field] + (what === 'less' ? -5 : 5));
      case 'arrive': return { action: { do: 'arrive', on: !buy.arrived }, hint: buy.arrived ? 'waiting' : 'arrived' };
      case 'reset': return { action: { do: 'reset' }, hint: 'ready', focus: '.detail :is(input, [data-do=arrive])' };
      default: return undefined;
    }
  },
  change(input: HTMLInputElement, { tables: { stock } }: State): Move | undefined {
    const field = input.name as Field;
    // 填得超出范围时状态可能没变，框里的数要自己改回来
    queueMicrotask(() => { if (input.isConnected && Number.isNaN(input.valueAsNumber)) input.value = String(stock[field]); });
    return set(field, input.valueAsNumber);
  },
  makers: () => import('./cups-motion').then(({ makers }) => makers),
} as unknown as Example;
