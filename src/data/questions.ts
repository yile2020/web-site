/** 首页深色区的问题卡。每张都要链接到站内已有的内容，没有内容的不放。
    answer 和卡片里的小组件（components/QuestionWidget.astro）都要和链接到的文章一致，改文章时一起改 */
export const questions = [
  { id: 'pick', topic: '选方向', text: ['想用 AI，', '先从哪件事下手？'], answer: '先选一件重复、量大、能判断对错，而且答错了有人能拦住的事。', path: '/guides/first-ai-project/' },
  { id: 'talk', topic: '刚起步', text: ['需求还没想清楚，', '能先聊吗？'], answer: '可以。说清楚现在怎么做、哪里费时间，就够开始聊了。', path: '/cooperation/#vague-idea' },
  { id: 'list', topic: '写需求', text: ['需求清单，', '要写到多细？'], answer: '不用写技术方案。写清这十项，对方就能评估。', path: '/guides/requirements-checklist/' },
  { id: 'range', topic: '小范围验证', text: ['先做个小范围验证，', '要准备什么？'], answer: '开始前就写下多好算通过、多差就停。样本太少，结果会晃得很厉害。', path: '/guides/ai-pilot/' },
  { id: 'cost', topic: '算费用', text: ['一个项目的费用，', '由什么决定？'], answer: '拆成五块，每块写清假设，几家的报价才比得了。', path: '/guides/budget-estimate/' },
  { id: 'legacy', topic: '改老系统', text: ['老系统，', '还能不能接着用？'], answer: '能。先摸清现状并备份，再打通数据，需要换的一块一块换。', path: '/scenarios/legacy-system/' },
  { id: 'rights', topic: '定合同', text: ['源码归谁，', '合同里怎么写？'], answer: '拿到源码不等于拥有著作权。四样东西要分开谈，都写进合同。', path: '/guides/source-code-copyright/' },
  { id: 'accept', topic: '做验收', text: ['系统做完了，', '怎么算合格？'], answer: '标准要在开发前写好。除了功能，还要核对能不能交接。', path: '/guides/acceptance-checklist/' },
];
