---
title: How to estimate a software budget
description: Split a software budget into five parts, compare quotes fairly, work out what AI usage will cost each month, and know what to cut first when the money is tight.
conclusion: “What does a system like this cost?” has no useful answer. Split the budget into development, data cleanup, integrations, rollout and training, and every year after. Write down what each part assumes, and have every developer quote on the same list.
order: 4
services: [software]
published: 2026-12-23
updated: 2026-12-24
---

## Why quotes for the same project are so far apart

Usually the developers are not pricing the same thing. You asked for “an order system”. One of them priced a screen for entering orders and a search box. Another priced a connection to the warehouse and accounting, your old data moved over, and different access for each role.

So before you compare totals, compare **what is included and what is assumed**.

If your project is large, or someone will audit the spending later, ask each developer to explain how they reached their estimate. For a small project, the method below is enough.

## Five parts, five numbers

| Part | What drives the cost | What people forget |
|---|---|---|
| Development | How many features, exceptions, roles and kinds of device | Permissions, activity logs, export, printing |
| Data cleanup | How much old data there is, and how messy it is | Your own people’s time to check it |
| Integrations | How many systems, and how helpful their vendors are | The other vendor may charge for access |
| Rollout and training | How many departments and locations | While old and new run side by side, staff do the work twice |
| Every year after | Servers, domain names, text messages, AI usage, maintenance | Year one is not the whole cost |

The number of exceptions often moves the price more than the number of features. A normal order is quick to build. Changed orders, returns, customers who pay later and orders placed for someone else are what take the time.

## Work out AI usage separately

An AI feature costs money each time it runs, so the more people use it, the more you pay. Here is a rough formula:

> Monthly cost ≈ tasks per day × days per month × average usage per task × the model’s price per unit

Take the price from the model vendor’s own website on the day you do the math. Don’t guess the average usage. Measure it in a small trial, then add some room, because in real life people ask twice and files are longer than your samples.

Ask three more questions. How much worse are the results with a cheaper model? Can you set a monthly limit? When you reach it, does the feature stop, or does someone get a warning?

## Get quotes you can compare

Send every developer the same documents, and ask each one to answer these points:

1. What are the parts, and which features are in each? **What is not included?**
2. Roughly how much work is each part, and who does it?
3. What does the price assume? For example, “the other system already has a way to connect”. What happens if that turns out to be wrong?
4. How many payments are there, and what do you receive for each?
5. How are changes priced?
6. What does the first year after launch cost, and each year after that?
7. Do you get the source code, and who owns the copyright?

When the answers come back, read points 1 and 3 first. A very low price often comes with a very short list of what is not included, or no list at all.

## Don’t force a fixed price on the unknown

Some things can’t be known at the start. Will the old system connect? Can AI read your paperwork accurately? If you insist on one total, a developer can only quote high to be safe, or quote low and charge you more later.

It is safer to split the work in two:

- **Pay a small amount to find out.** Keep the scope tight. It should answer three questions: can it be done, how well does it work, and what would the rest cost?
- **Set the real budget once you have the results.** If it doesn’t work, that small amount is all you lose.

A guide to buying custom software from 18F, once the US government’s own software team, gives [similar advice](https://guides.18f.org/derisking-government-tech/buying-development-services/): budget for a prototype of one small part before you award the contract for the whole system.

For the AI version of this, read [How to run an AI pilot](/guides/ai-pilot/).

## What to cut first

You can cut these:

- The good-looking dashboard that nobody will check every day
- Features you would use a few times a year. Do those by hand for now
- The second kind of device. Start with the web version, and add an app when people really need it away from their desks
- Data from many years ago. Keep an archive you can search

Keep these:

- Backups, and one real test of restoring them
- Permissions and activity logs
- Time for testing before you sign off
- Documents. Without them, the next developer has to work everything out again

## Do your own math first

- How many people work on this today, and for how many hours a month?
- What does one mistake cost to fix?
- Once the new system is running, which of those hours really disappear, and which just move somewhere else?
- How many years until it pays for itself? If the answer is a lot of years, look for something ready-made to buy.

The numbers don’t have to be exact, but write them down. After launch, they are how you will know whether it was worth it.

If your requirements aren’t clear yet, go through the [ten-point list](/guides/requirements-checklist/) first. An estimate is only as good as the list behind it.
