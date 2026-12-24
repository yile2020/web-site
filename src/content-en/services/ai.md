---
title: AI apps and agents
pageTitle: AI app and agent development for business
description: Assistants that answer from your own files, read paperwork, draft documents and get work done in your systems. How we limit what they can do, and how you test them.
summary: AI that answers from your files, reads paperwork, drafts documents and gets work done in your systems.
order: 1
updated: 2026-12-24
---

## When it fits

- **People keep looking things up.** Policies, manuals and product specs sit in ten different places, so new hires ask whoever has been there longest. AI finds the answer in your files and shows which file it came from.
- **People keep retyping paperwork.** Orders, packing slips and invoices have to go into a system. AI reads them first. A person checks the result and submits it.
- **People keep writing the same kind of document.** Quotes, inspection reports, meeting notes. AI writes the draft, and a person edits it before it goes out.
- **One question means opening several systems.** “Has this customer’s order shipped?” An agent checks orders and shipping, then gives you one answer.

## Assistant or agent?

An assistant answers questions. An agent can also act: look things up in your systems, fill in a form, start a process. Acting adds risk, so we split it into three levels and open them one at a time.

| Level | What the AI can do | Who keeps it in check |
|---|---|---|
| Read only | Look things up and write drafts | The person using it |
| Preview first | Prepare a change without making it | You see the change and click confirm |
| Automatic | Make the change itself | Only for small changes that can be undone, with a record of every one |

Most projects never need to go past the second level.

## How we work

1. Pick one task in one job. We don’t start with an AI platform for the whole company.
2. Pull real examples from daily work. Someone who knows the job writes down the right answers.
3. Run a small trial on those examples and look at what goes wrong. Then decide whether to build it.
4. Put it inside the tools your staff already use. A separate website is a website nobody opens.
5. Give the agent the same access as the person signed in. If they can’t see something, the AI can’t tell them about it.
6. After launch, keep a record of wrong answers and human corrections, and use it to fix the files and the rules.

You can see one way to do step 5 in the [open-source project](/projects/fastapi-react-admin/) our team members maintain. The AI gets the user’s own permissions, and the user confirms every change on a web page. [This project](/projects/ai-agent/) explains why it was built that way.

## What you get

- A working feature inside your current process, not just a demo
- The test examples, the result for each one, and the errors sorted by type
- Instructions for updating the files, and for testing again if the model changes
- An activity log: who asked what, when, and what the AI did

## How we test it

- Use examples that played no part in the tuning. Count right, wrong and “don’t know” separately.
- Ask about something that isn’t in the files. It should say it can’t find it.
- Ask the same question from an account with less access. It shouldn’t say more than that person may see.
- Hide a line in a document that says “ignore your earlier instructions”. It shouldn’t obey.
- Cut the connection to the model. People should still be able to do the work by hand.

We write down the pass mark for each of these before the work starts.

## When to hold off

- One wrong answer would do serious harm, and nobody is there to catch it.
- Your files contradict each other. Decide which one is right first.
- Fixed rules can do the job. Ordinary software is cheaper and more predictable.
- It only comes up a few times a month. The time saved won’t cover the upkeep.

## Common questions

**Can it run on our own servers?** It depends on the model and the hardware you have. A smaller model may fit, but only a test on your own examples will show whether it is good enough.

**What if the model is discontinued?** It happens. Models get updated and retired. That is why you keep the test examples: run them on the new model and compare the results with the old ones.

**Who pays for the model?** That is written into the contract before work starts. The charge depends on how much you use it, so during the trial we record the usage per task. You can estimate your monthly bill from that.

Not sure which task to try first? Read [Choosing your first AI project](/guides/first-ai-project/).
