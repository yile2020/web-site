---
title: System integration
pageTitle: System integration for orders, stock and accounting
description: Connect orders, stock, accounting and your online store so data moves by itself. Four ways to do it, what to ask first, and what happens when a connection drops.
summary: Your systems pass data to each other, so nobody retypes it. If one goes down, missed records are sent later, and only once.
order: 4
updated: 2026-12-24
---

## When it fits

- The same order is typed into the online store, then the warehouse system, then accounting.
- Stock in two systems is always a few items apart, and nobody can say why.
- You have to send data to a customer’s system, a marketplace or your parent company.
- A machine has the numbers, but someone has to walk over and read the screen.

## Four questions to settle first

1. **Which system is right?** When two disagree, one has to win. Decide this for each kind of data. Prices might come from accounting, for example, and stock from the warehouse.
2. **Do the codes match?** If the same item has a different name in each system, you need a matching table first.
3. **How fast does it have to be?** Some data must arrive in seconds. For some, once a day is plenty. Faster costs more and gives you more that can break.
4. **Will the other side help?** Is there an official way to connect? Do they charge for it? Who picks up the phone when it stops working?

## Four ways to connect

| Method | When to use it | Watch out for |
|---|---|---|
| Their API (an official connection for other software) | First choice, if it is documented and maintained | Usage limits and version changes |
| They notify you | You need speed, and their system can send updates | Notices get lost or sent twice, so check on a schedule as well |
| Files swapped on a schedule | An old system with no API | Agree on the format, and never read a half-written file |
| Reading their database | Nothing else is possible | Get permission first, and only read. Their next upgrade may break it |

There is also software that clicks through screens the way a person would. It breaks as soon as a screen changes, so treat it as a stopgap.

## What happens when something fails

Moving data is easy. The hard part is the bad days: the network drops, the other system restarts, the same record arrives twice. Every connection we build has to answer four questions:

- If a transfer fails, does it retry? After how many tries does it tell someone, and whom?
- If the same record arrives twice, is it counted once?
- After half a day offline, how do the missed records get sent?
- Does it compare the two sides every day and show which records differ?

## What you get

- The connection, up and running
- A field map: which field on one side feeds which field on the other, and how values are converted
- A page listing failed transfers, with the reason and a button to send again
- Instructions for what to change if the other system’s API changes

## How we test it

- Create, change and cancel a record. Both sides should match each time.
- Send the same record twice. It should count once.
- Cut the connection for a while, then restore it. The missed records should arrive, and quantities and amounts should match.
- Break one record on purpose. Someone should be told, and the rest should keep moving.
- Take a few days of real data and compare the totals on both sides.

## When to hold off

- One of the systems is about to be replaced. Replace it, then connect.
- There are only a few records a day, and typing them takes minutes.
- The other system doesn’t allow it, and you have no written permission.

## Common questions

**What if the other vendor won’t give us an API?** See whether their system can export files on a schedule. If it can’t, you will need to ask them for permission. We don’t work around another company’s restrictions to get at data.

**Who watches it afterwards?** It sends an alert when something fails, but you need to name one person to receive it. How long we maintain it, and at what cost, is written into the contract before work starts. [Legacy systems](/services/legacy/) lists what maintenance covers.

**If we add a third system, do we start over?** No. The matching table and the failure handling carry over. The new system’s side still has to be built and tested.
