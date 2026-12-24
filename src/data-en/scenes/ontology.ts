import type * as zh from '../../data/scenes/ontology';

export const text: typeof zh.text = {
  names: { order: 'Order', client: 'Customer', product: 'Product', stock: 'Stock', buy: 'Purchase\norder', maker: 'Supplier' },
  links: ['from', 'for', 'has', 'if low', 'to'],
  systems: ['Orders', 'Warehouse', 'Purchasing'],
  items: [['Order 1024', 'Corner Cafe', 'Blue mug'], ['20 in stock', 'MUG-07'], ['PO 35', 'Eastside\nMugs', 'Blue B7']],
  same: 'It’s the same mug',
  tags: { order: 'Not shipped', product: 'Needs 50', stock: 'Only 20', buy: '3 days late', maker: 'Reminded' },
  why: 'Why hasn’t this order shipped?',
  whyTall: 'Why hasn’t this\norder shipped?',
  answer: 'Low on mugs, restock is late',
  basis: 'Why',
  proof: ['20 of 50 in stock', 'PO 3 days late'],
  button: 'Remind supplier',
  confirm: 'Only if you confirm',
};

export const fit: typeof zh.fit = {
  wide: {
    size: 26, small: 24, columns: [117, 362, 610], cups: [92, 310, 520],
    tags: { order: 49, product: 24, stock: 30, buy: 24, maker: 24 },
    why: 'translate(638 42) scale(.86)', answer: 28, proof: [-169, 12, 20], button: [204, 23],
  },
  tall: {
    size: 24, small: 20, columns: [105, 368], cups: [96, 240, 384],
    tags: { order: 44, product: 30, stock: 30, buy: 30, maker: 30 },
    why: 'translate(416 36) scale(.72)', answer: 25, proof: [-72, 96, 18], button: [200, 22],
  },
};
