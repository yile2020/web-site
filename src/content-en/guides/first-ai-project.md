---
title: Choosing your first AI project
description: How to pick a first AI project that has a fair chance of working. Four questions to screen your ideas, a simple test on real examples, and what to have ready before you start.
conclusion: Pick a task that is repetitive and frequent, has a clear right answer, and has a person who can catch mistakes. Test it on a few dozen to a hundred or so real examples. Build it only if the results are good enough.
order: 1
services: [ai]
scenarios: [customer-service, document-entry, contract-review]
published: 2026-12-23
updated: 2026-12-24
---

## Start with “What happens when it’s wrong?”

A large language model can write something that sounds right and isn’t. OWASP, a nonprofit that works on software security, lists this among the main risks of using these models. It gives two reasons that matter here. The model fills gaps in what it knows with statistical patterns, and people trust the answer too much to check it ([OWASP, Misinformation](https://genai.owasp.org/llmrisk/llm092025-misinformation/)).

So don’t begin with “Can AI do this?” Ask “When it gets this wrong, who will notice, and will there be time to fix it?”

## Four questions to screen your ideas

| Question | Start here | Leave for later |
|---|---|---|
| How often does it come up? | Many times a day | Once or twice a month |
| Is there a right answer? | Yes. An expert can tell at a glance | Everyone gives a different answer |
| What if it is wrong? | Someone checks and fixes it | It does damage, and nobody checks |
| Is it written down? | Yes, in files or records you already have | It is all in one person’s head |

An idea that gets “Start here” four times belongs on your shortlist. If the third answer is “Leave for later”, add a step where a person checks the result before you think about building anything.

## Test it on your own examples, not a demo

The questions in a demo have usually been picked to work. Running your own test is not hard:

1. Pull a few dozen to a hundred or so real questions or documents from daily work, picked at random. If you also want to try hard cases, keep them in a separate set.
2. Have someone who knows the job write down the right answers. After that, change an answer only if it is clearly wrong, and note why.
3. Run every example through the system. Mark each one right, wrong or “couldn’t answer”.
4. Read the wrong ones. Was the information missing from your files? Was it out of date? Or did the AI misread it?

There is no official number of examples. A few dozen to a hundred is simply a practical place to start, and the fewer you use, the more luck plays a part. [How to run an AI pilot](/guides/ai-pilot/) shows how much, and how to sort the errors.

## Make it answer from your files

The usual approach is to search your files for the relevant passages first, then have the model answer from those passages. It is called retrieval-augmented generation, or RAG. The paper that introduced the name found that, on the writing tasks it tested, this produced more specific and more factual text than a comparable model working from memory alone ([Lewis et al., 2020](https://arxiv.org/abs/2005.11401)).

It reduces made-up answers. It doesn’t end them. The system should still show where each answer came from and say so when it finds nothing, and a person should confirm anything important.

## Be stricter when the AI can act

If the AI can change data, send messages or place orders, a wrong answer is no longer the only risk. Someone can hide an instruction in an email or a document, and the model may follow it. This is called prompt injection. OWASP’s advice includes giving the model only the access it needs and having a person approve high-risk actions ([OWASP, Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)).

## Staff only, or open to the public?

The same question-and-answer tool is a different project once customers can use it. Your staff can spot an odd answer and ask a colleague. A customer will take it as your company’s word. The OWASP page on misinformation mentions an airline that was successfully sued after its chatbot gave travelers wrong information.

The rules for public AI tools and for personal data depend on where you and your users are. Ask a lawyer before you open a tool to the public. Privacy law can apply to an internal tool too.

## You are ready to start when

- You have picked one specific task and can say how much time it takes each day.
- You have a set of real examples with the right answers written down.
- You have decided what result would justify spending more.
- You know who will check the output and who will keep the files up to date.
