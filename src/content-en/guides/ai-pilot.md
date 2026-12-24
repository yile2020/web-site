---
title: How to run an AI pilot
description: How to test an AI idea on a small scale and get a result you can trust. Set the pass mark first, compare with people, use enough real examples and sort the errors.
conclusion: Before you start, write down what counts as a pass and what would make you stop. Test on real examples the AI has not been tuned on, compare with how well people do the job today, and sort the errors. With only a few dozen examples, the accuracy you measure can be off by ten points or more.
order: 7
services: [ai]
scenarios: [customer-service, document-entry, contract-review]
published: 2026-12-23
updated: 2026-12-24
---

This guide assumes you know what you want to try. If you don’t, read [Choosing your first AI project](/guides/first-ai-project/) first. What follows is about testing the idea so that one impressive demo doesn’t fool you.

## Write three lines before you start

1. **What you will measure.** For example, “the share of drafts our support team sends without major edits”. “Works well” is not a measure.
2. **What counts as a pass, and what makes you stop.** Write down both numbers. Anything in between means “adjust it and test once more”.
3. **Who decides.** Name one person who knows the job and will judge right and wrong. It shouldn’t be the person who built it.

Do this before you see any results. Afterwards, it is too easy to move the bar to wherever the results landed.

## Measure how well people do it today

Many pilots skip this step. If your people already make mistakes when they type in orders, it is unfair to ask the AI for zero. If they almost never make one, 90% may not be good enough.

Take the same set of examples and write down three things: how long one takes a person, how many they get wrong, and how long it takes before anyone notices. Compare everything that follows with those numbers.

## Prepare the examples

- **Pick them at random from real work.** Then add a separate set of hard ones: blurry scans, documents with errors, vague questions. Score the two sets separately.
- **Split them in two.** Use one part for tuning. Lock the other away until the final test, and use fresh examples if you test again. A good score on questions the AI was tuned on means nothing.
- **Add a few with no answer.** See whether it admits that it doesn’t know.
- **Take out personal information.** Replace names, phone numbers and ID numbers first.

## Small samples swing a lot

Say you measure 90% accuracy. How close that is to the truth depends on how many examples you tested:

| Examples tested | Correct | The true level is probably between |
|---|---|---|
| 20 | 18 | 70% and 97% |
| 50 | 45 | 79% and 96% |
| 100 | 90 | 83% and 94% |
| 300 | 270 | 86% and 93% |

These are 95% confidence intervals, calculated with the Wilson method described in the [NIST statistics handbook](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm). They assume your examples were picked at random from real work. If somebody chose them, even a narrow range tells you nothing.

In practice:

- A few dozen examples can separate “hopeless” from “promising”. They can’t separate 88% from 92%.
- If two models are a few points apart on a small sample, call it a tie and take the cheaper or faster one.
- If a mistake in one field is expensive, test that field with more examples and score it separately.

## Sort the errors, don’t just count them

Ten mistakes can mean very different things:

| What went wrong | What it tells you | What to do next |
|---|---|---|
| The answer isn’t in your files | The AI is not the problem | Add the missing information |
| Your files contradict each other | The AI is not the problem | Have a person decide which one is right |
| It found the wrong passage | The search step needs work | Adjust it and test again |
| It found the right passage and misread it | The instructions or the model need to change | Adjust it and test again |
| It made up a believable answer | This one can do real harm | Make it show sources, have a person confirm, then test again |
| Your answer key was wrong | This happens a lot | Correct the key and count again |

Count one more kind separately: **wrong, but sounds certain**. People catch an answer that hesitates. An answer that looks right goes straight through.

## Let the real users try it for a few days

After the test on past examples, ask two or three employees to use it in their normal work. Watch for these things:

- After the first few days, do they still open it?
- Counting the time spent checking, is it really faster than before?
- What do they correct most often?
- Do they gradually stop checking?

The last one is bad news. The more accurate the AI is, the more people relax, so keep asking for confirmation on the fields that matter.

## What you should have at the end

A report of a few pages that says:

- How many examples were tested, how they were picked and who judged them
- How it compares with people: how much faster, and with more errors or fewer
- The types of errors, with an example of each, including the ones still unsolved
- How much model usage each task takes, and roughly what it costs
- A recommendation: go on, adjust and test again, or stop

“Stop” is a useful result. It is far better to spend a little and learn that now than to find out after building the whole system.

## How pilots go wrong

- A demo on hand-picked examples is presented as a test.
- The questions keep changing until it passes.
- The report gives one accuracy figure and never says what the errors were.
- It never ends, because every week brings a new idea. Set the end date before you start.
- The quick test version goes straight into daily use with no permissions, no backups and no activity log.
