import type * as zh from '../../data/scenes/multi-system';

export const text: typeof zh.text = {
  shop: 'Store',
  depot: 'Warehouse',
  bank: 'Finance',
  slip: 'Order',
  copy: 'Order',
  one: '1 order',
  two: '2 orders',
  have: 'In stock',
  none: 'Empty',
  sorry: 'Sorry, it’s sold out',
  price: 'Prices',
  stock: 'Stock',
  paid: 'Payments',
  mine: 'My call',
  dup: 'Already got it',
  wait: 'Closed',
  help: 'Needs a look',
  row: (n: number) => `Order ${n}`,
  miss: '1 missing',
};

export const fit: typeof zh.fit = { slip: [-43, 84], copy: [-46, 88], gap: 92, stop: 291, count: [0, 252], book: [21, 27] };
