/** 采购询价（这批纸箱找谁买）的规则：三张询价单各走到哪一步、能不能开标、谁看得到价、哪家最便宜哪家赶得上。
    这里只有结构和规则，没有一句给人看的话；字在 data/ontology-bids.ts。改了要跑 npm test */
import { markOf, type Answer as Reply } from '../core.ts';

export type RfqId = 'box' | 'tape' | 'film';
export const rfqIds: RfqId[] = ['box', 'tape', 'film'];
export type Slot = 0 | 1 | 2;
export const slots: Slot[] = [0, 1, 2];
/** 图上的主要东西：采购申请、三张询价单、眼前这张收到的三份报价，和报价的三家供应商 */
export type NodeId = 'request' | RfqId | `q${Slot}` | `m${Slot}`;
export type SideId = 'order' | 'product' | 'receipt' | 'payment';
export type ThingId = NodeId | SideId;
/** 要补的一处：最少几家报价才能开标 */
export type Spot = 'quorum';
export type PartId = NodeId | Spot | `request-${RfqId}` | `rfq-q${Slot}`;
/** 身份：采购员、采购主管、仓库主管 */
export type Who = 'buyer' | 'lead' | 'keeper';
export const seesPrice = (who: Who) => who !== 'keeper';

/** arrive 是几日能到。off 是这家撤回了报价 */
export interface Quote { maker: string; short: string; price: number; arrive: number; off?: boolean }
/** due 是截止那天。开标以后才有 opened，选定以后才有 chosen */
export interface Rfq { id: string; item: string; count: number; unit: string; due: number; quotes: Quote[]; opened?: boolean; chosen?: Slot }
export interface Tables {
  today: number;
  /** 几日前要到 */
  need: number;
  request: string;
  rfqs: Record<RfqId, Rfq>;
  /** 核对用的标准答案，人写的，不从规则里推 */
  key: Record<PaperId, string | number>;
}
/** min 是最少几家报价才能开标。没有就是没人定过 */
export interface Ontology { min?: number }

/** 报价中 → 已截止 → 已开标 → 已选定，只能往前走 */
export type Stage = 'quoting' | 'closed' | 'opened' | 'chosen';
export const stages: Stage[] = ['quoting', 'closed', 'opened', 'chosen'];
export const stageOf = ({ opened, chosen, due }: Rfq, today: number): Stage => (chosen !== undefined ? 'chosen' : opened ? 'opened' : due < today ? 'closed' : 'quoting');
/** 还算数的报价，和它在第几格 */
export const live = ({ quotes }: Rfq) => quotes.flatMap((quote, i) => (quote.off ? [] : [{ ...quote, slot: i as Slot }]));

/** 少于这个数又没人定过规矩，就要问一声 */
export const usual = 3;
/** 能不能开标。unsure 是现在的规矩没拦着，可是报价少，够不够没人定过 */
export interface Verdict { ok: boolean; why: 'ok' | 'unsure' | 'opened' | 'early' | 'none' | 'few'; got: number; min?: number }
export function check({ rfqs, today }: Tables, { min }: Ontology, id: RfqId): Verdict {
  const rfq = rfqs[id];
  const got = live(rfq).length;
  if (rfq.opened) return { ok: false, why: 'opened', got };
  if (rfq.due >= today) return { ok: false, why: 'early', got };
  if (!got) return { ok: false, why: 'none', got };
  if (min === undefined) return { ok: true, why: got < usual ? 'unsure' : 'ok', got };
  return got < min ? { ok: false, why: 'few', got, min } : { ok: true, why: 'ok', got };
}
export const checkAll = (t: Tables, o: Ontology) => rfqIds.map((id) => ({ id, ...check(t, o, id) }));
export type Sheet = ReturnType<typeof checkAll>;

/** 最便宜的，和赶得上的里面最便宜的 */
export function best(rfq: Rfq, need: number) {
  const list = live(rfq).sort((a, b) => a.price - b.price || a.arrive - b.arrive);
  return { cheap: list[0], timely: list.find(({ arrive }) => arrive <= need) };
}

export type PaperId = 'box' | 'tape' | 'film' | 'cheap' | 'when' | 'award';
/** 「都开标」和「选哪家」要看眼前走到哪一步，不进核对的题 */
export type QuestionId = PaperId | 'open' | 'pick';
export type Answer = Reply<PartId, Spot, ThingId>;

const toQuotes = (rfq: Rfq): PartId[] => ['box', ...live(rfq).flatMap(({ slot }): PartId[] => [`rfq-q${slot}`, `q${slot}`])];
const can = (id: RfqId) => (t: Tables, o: Ontology): Answer => {
  const { why, ok, got, min } = check(t, o, id);
  const { item, due } = t.rfqs[id];
  const path: PartId[] = ['request', `request-${id}`, id];
  return { value: why === 'opened' ? 'opened' : ok ? 'yes' : 'no', say: { ok: 'canYes', unsure: 'canUnsure', opened: 'canOpened', early: 'canEarly', none: 'canNone', few: 'canFew' }[why], with: { item, due, got, min: min ?? 0, today: t.today }, path: min !== undefined ? [...path, 'quorum'] : path, see: id, gap: why === 'unsure' ? 'quorum' : undefined };
};
/** 开标以前，谁问价格都一样：看不到 */
const sealed = ({ rfqs: { box } }: Tables): Answer | undefined => (box.opened ? undefined
  : live(box).length ? { value: 'sealed', say: 'sealed', with: {}, path: toQuotes(box), see: 'box' } : { value: 'none', say: 'noQuotes', with: {}, path: ['box'], see: 'box' });

const rules: Record<QuestionId, (t: Tables, o: Ontology, who: Who) => Answer> = {
  box: can('box'),
  tape: can('tape'),
  film: can('film'),
  cheap(t, _, who): Answer {
    const { box } = t.rfqs;
    const closed = sealed(t);
    if (closed) return closed;
    if (!seesPrice(who)) return { value: null, say: 'priceHidden', with: {}, path: ['box'], denied: true };
    const { short, price, arrive, slot } = { ...best(box, t.need).cheap! };
    return { value: short, say: arrive > t.need ? 'cheapLate' : 'cheap', with: { short, price, arrive, late: arrive - t.need }, path: ['box', `rfq-q${slot}`, `q${slot}`], secret: true };
  },
  open(t, o): Answer {
    const sheet = checkAll(t, o);
    const ready = sheet.filter(({ ok }) => ok).length;
    const find = (kind: Verdict['why']) => sheet.find(({ why }) => why === kind);
    const path: PartId[] = ['request', ...rfqIds.flatMap((id): PartId[] => [`request-${id}`, id])];
    return { value: ready, say: ready ? 'open' : 'openNone', with: { total: sheet.length, ready }, path: o.min !== undefined ? [...path, 'quorum'] : path, tier: 'ask', see: (find('few') ?? find('unsure') ?? sheet.find(({ ok }) => ok) ?? sheet[0]!).id, gap: find('unsure') && 'quorum' };
  },
  /** 只查、只比，AI 可以直接做；选定是另一件事，见 award */
  pick(t, _, who): Answer {
    const { box } = t.rfqs;
    const closed = sealed(t);
    if (closed) return closed;
    if (box.chosen !== undefined) {
      const { short, price, arrive } = box.quotes[box.chosen]!;
      const path: PartId[] = ['box', `rfq-q${box.chosen}`, `q${box.chosen}`];
      return seesPrice(who) ? { value: short, say: 'picked', with: { short, price, arrive }, path, secret: true, tier: 'free' } : { value: short, say: 'pickedHidden', with: { short, arrive }, path, tier: 'free' };
    }
    if (!seesPrice(who)) return { value: null, say: 'pickHidden', with: {}, path: toQuotes(box), see: 'box', denied: true };
    const { cheap, timely } = best(box, t.need);
    if (!cheap) return { value: 'none', say: 'noQuotes', with: {}, path: ['box'], see: 'box' };
    const say = timely === undefined ? 'pickLate' : timely.slot === cheap.slot ? 'pickClear' : 'pick';
    return { value: 'yours', say, with: { cheap: cheap.short, late: cheap.arrive - t.need, timely: timely?.short ?? '', need: t.need }, path: toQuotes(box), see: 'box', secret: true, tier: 'free' };
  },
  when(t): Answer {
    const { box } = t.rfqs;
    if (!box.opened) return { value: t.need, say: 'whenSealed', with: { need: t.need }, path: ['request', 'request-box', 'box'], see: 'request' };
    const list = box.chosen === undefined ? live(box) : [box.quotes[box.chosen]!];
    return { value: t.need, say: box.chosen === undefined ? 'whenOpen' : 'whenChosen', with: { need: t.need, count: list.length, ...Object.fromEntries(list.flatMap(({ short, arrive }, i) => [[`short${i}`, short], [`arrive${i}`, arrive]])), short: list[0]!.short, arrive: list[0]!.arrive }, path: toQuotes(box), see: 'box' };
  },
  award(t): Answer {
    const { box } = t.rfqs;
    if (box.chosen !== undefined) return { value: 'chosen', say: 'awardDone', with: { short: box.quotes[box.chosen]!.short }, path: ['box', `rfq-q${box.chosen}`, `q${box.chosen}`], tier: 'never' };
    return { value: 'never', say: box.opened ? 'award' : 'awardSealed', with: {}, path: ['box'], tier: 'never' };
  },
};
export const ask = (id: QuestionId, tables: Tables, ontology: Ontology, who: Who = 'buyer') => rules[id](tables, ontology, who);

export const paper: PaperId[] = ['cheap', 'box', 'film', 'when', 'award', 'tape'];
export const exam = (tables: Tables, ontology: Ontology) => paper.map((id) => {
  const answer = ask(id, tables, ontology);
  return { id, answer, mark: markOf(answer.value, tables.key[id]) };
});
