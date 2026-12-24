---
title: Support answers the same questions all day
pageTitle: AI knowledge base for customer support teams
description: Product facts are spread over many files, so your support team keeps answering the same questions from memory. AI finds the answer, drafts a reply with its source, and a person sends it.
dept: Customer support
who: Support teams with a long product list and a steady stream of questions every day
services: [ai]
order: 1
problem: Product facts are spread over many files. New hires guess, and the experienced people keep getting interrupted.
approach: Put the files in one knowledge base. AI drafts each reply and names its source. A person edits and sends it.
deliverables: Draft replies inside your support tool, the cleaned-up files, rules for updating them and the test results.
acceptance: We test with real questions picked together in advance. The answer and its source are scored separately, and both have to reach the agreed mark.
updated: 2026-12-24
story:
  picture: A customer asks whether a part fits older models. AI finds page 12 of the manual in the filing cabinet and writes a draft. A support agent checks it, then sends it
  trouble:
    - title: The same questions, again
      text: Customers keep asking. Your team keeps typing the same answer.
    - title: The answer could be anywhere
      text: The manual, the price list, an old chat. New people give up and ask whoever has been there longest.
  solve:
    - title: Put everything in one cabinet
      text: Keep what people use. Throw out what is out of date.
    - title: AI looks there first
      text: It writes a draft and tells you which page the answer came from.
    - title: A person checks, then sends
      text: Wrong? Fix it. Nothing reaches a customer until someone has read it.
    - title: No answer, no guessing
      text: If it isn’t in the cabinet, or the customer wants to talk price, a person takes over.
  before:
    - Typing the same answer many times a day
    - New hires guess, and the experienced people keep getting interrupted
    - Two people give two answers, and the customer sends you both screenshots
  after:
    - The draft is waiting. Someone reads it, fixes it and sends it
    - New hires can see which page the answer came from
    - Everyone answers from the same files
  fit:
    - Customers ask the same handful of things
    - The answers exist. They are just hard to find
    - Someone is willing to keep the files up to date
  unfit:
    - Every question is different and needs judgment or a negotiation
    - Nobody will update the files, so the answers will soon be out of date
    - Only a few people ask each day. A good FAQ page will do
  prepare:
    - Real questions customers asked recently. A few hundred is ideal, but a few dozen is enough to start
    - The manuals and price lists you use now, with a note saying which version is current
    - Someone experienced who can tell a right answer from a wrong one, for a little time each week during the trial
---

Not sure which questions to start with? Read [Choosing your first AI project](/guides/first-ai-project/).

## How it works, step by step

1. We collect the questions customers asked recently, remove names and phone numbers, and sort them. A few types usually make up more than half.
2. We clean up only the files those questions need. Out-of-date ones go. Where two files disagree, you decide which is right.
3. AI writes drafts from those files and nothing else, and marks the exact passage it used. One click opens the original.
4. If the files don’t have the answer, it says “Not found” and passes the question to a person.
5. Your team stays in the chat tool they already use. They see the draft, edit it and send it. Every edit is kept, and a weekly look at them shows which files need work.

## What AI does and what people do

- **AI:** finds the passage, writes the draft, shows where it came from. If it can’t find an answer, it says so.
- **People:** decide which files go in, check the draft, fix the tone and press send. When AI finds nothing, a person answers the customer and adds the answer to the files.
- **Prices, refunds and delivery dates:** a person answers. AI only points to where to look.

## What you get

- Draft replies inside your support chat tool. We agree which tool before we start
- The cleaned-up files, plus an agreement on who updates them and how often
- A test set: the questions, the right answers, and how the AI did on each one
- A maintenance guide

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

Before the work starts, we pick a set of real customer questions with you and write down the right answers. Then we test one by one:

- Is the answer right, and is the source right? We score the two separately
- When the files don’t have the answer, does it say so?
- Does it still find the answer if the question is reworded or has a typo?
- How long does a draft take to appear?
- When a file changes, does the answer change with it?

The pass mark for each one is written down before the work starts.
