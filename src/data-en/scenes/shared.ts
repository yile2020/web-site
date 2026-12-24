import type * as zh from '../../data/scenes/shared';

export const shared: typeof zh.shared = { cabinet: 'Files', old: 'OLD', mismatch: 'No match' };

/** Advance widths of Instrument Sans at weight 600, in hundredths of an em. Anything not listed counts as 60. */
const widths: [number, string][] = [
  [19, ' '], [25, "I|"], [27, "'ijl,.:;’!"], [38, 'fr1'], [42, 't*J()/'], [46, '"“”-s'], [51, 'z'], [55, '+<=>×c'],
  [57, '27ake35?'], [60, 'FLx8ou'], [62, 'hn469bdgpq'], [64, 'EZ$BS'], [67, 'RTP0'], [71, 'UYKX'], [74, 'HN#AVC'], [77, 'DG&'], [80, '%Ow'], [83, 'Q@'], [92, 'Mm'], [109, 'W'],
];
const table = new Map(widths.flatMap(([width, chars]) => [...chars].map((char) => [char, width / 100] as const)));
const line = (text: string, size: number) => [...text].reduce((sum, char) => sum + (table.get(char) ?? 0.6), 0) * size;

export const measure: typeof zh.measure = (text, size) => Math.round(Math.max(...text.split('\n').map((part) => line(part, size))));
