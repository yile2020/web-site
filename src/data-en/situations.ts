import type * as zh from '../data/situations';

export const situations: typeof zh.situations = [
  {
    name: 'You have a spec',
    summary: 'You know what you want. We build it.',
    details: [
      'Send us a requirements list, a prototype or any description you have. We estimate and build from that.',
      'Before work starts we agree on three things: what is included, how it will be tested and what you receive. If something is unclear, we ask first.',
    ],
  },
  {
    name: 'You have a problem',
    summary: 'Something is slow or keeps going wrong, but you don’t know what to build yet.',
    details: [
      'We start with the work itself: how it is done today, where it gets stuck and who it affects. Then we look at ways to fix it.',
      'We test one specific piece first. If it works, we build it properly. If it doesn’t, we stop or try another way.',
    ],
  },
  {
    name: 'You have a system',
    summary: 'It still runs, but it needs changes, connections or someone to look after it.',
    details: [
      'We read the code and documents and watch it run. Then we can tell you what can change, what is risky and whether we should take it on.',
      'We can change it, connect it to other systems, or simply maintain it.',
    ],
  },
];
