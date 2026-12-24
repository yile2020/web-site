---
title: An old system that still runs but can’t be changed
pageTitle: How to replace a legacy system one part at a time
description: Everyone is afraid to change the old system, so people copy data to the new one by hand. We study it and back it up, connect the two, then replace it in parts, with a way back at each step.
dept: Legacy system
who: Companies with a system that is many years old and a developer nobody can reach
services: [legacy, integration]
order: 9
problem: Everyone is afraid to change the old system, and it doesn’t connect to the new one. People copy data back and forth between them.
approach: Find out what is there and back it up. Connect the data. Then replace what needs replacing, one part at a time, with old and new running side by side.
deliverables: A description of the current system, the data connection, the replaced features and the steps for going back.
acceptance: Old and new run side by side for a while, and the data has to match item by item. We also go back to the old system once, for real, before the final switch.
updated: 2026-12-24
story:
  picture: A bridge joins an old computer and a new one. The orders walk across by themselves, and the employee who used to copy them holds a cup of tea
  trouble:
    - title: It still runs, and nobody wants to touch it
      text: The person who built it can’t be reached, and the notes they left have gaps.
    - title: Copy it over, copy it back
      text: Orders go one way, stock figures come back the other. Every day.
  solve:
    - title: Map it first, and keep a backup
      text: We spend a day watching the people who use it, on site or by video. Then we restore the backup once, to prove it works.
    - title: Build a bridge
      text: Nothing gets torn out yet. The orders cross by themselves, and the copying stops.
    - title: Replace it block by block
      text: The edges first, then the core. The parts that still work well stay.
    - title: Run both, then switch off the old one
      text: The results have to match. Before the switch, we go back once to prove we can.
  before:
    - Every day someone copies the orders over, then copies the stock figures back
    - Everyone knows it needs to change, and nobody wants to start
    - The original developer is gone, and the documentation has gaps
  after:
    - Orders go across by themselves
    - One part is replaced at a time, and each step can be undone
    - You have a document that explains what the system does today
  fit:
    - You still use the system, but everyone is afraid to change it
    - People copy data by hand between the old system and the new one
    - Someone who has used it for years can explain how it works day to day
  unfit:
    - The original vendor still supports it and is willing to help connect it. Going to them is usually easier
    - You have no source code and no right to access the data. There is little we can do until that is settled
    - The whole system is being replaced within six months. A backup and a stopgap are enough
  prepare:
    - Access to the server and the data, plus any source code and documents you have
    - The original contract, to see what it says about who owns the source code
    - Someone who has used the system for years. They know what the documents leave out
    - A quiet period in your business, when we can schedule the switch
---

For what day-to-day upkeep and changes include, see [legacy systems](/services/legacy/).

## How it works, step by step

1. **Find out what is there.** Is there source code? Can we get to the data? Which features do people really use every day? A day next to the people who use it teaches us more than the documents do.
2. **Make a full backup, and restore it for real.** We go on only when we know there is a way back.
3. **Connect first, replace later.** If the two systems can be linked directly, we link them. If not, we export and import on a schedule. Either way, the hand copying stops first.
4. **Ask about the odd rules.** Why does one customer’s order need an extra step? There is usually a reason. Once we understand it, you decide whether it stays.
5. **Replace one part at a time.** Start at the edges, with things like searches and reports. Then move to what matters most, such as entering orders. After each part, old and new run side by side for a while.
6. **Sort the old data into two groups.** What you still use moves to the new system. Records from many years ago can stay in a copy you can search. They don’t all have to move.

You may not need to replace everything. If a part is stable and does its job, keep it.

## What the software does and what people do

- **Software:** lists the features and data in the old system. It compares old and new item by item every day and shows the differences. It makes the switch step by step, with a way back.
- **AI can help:** it can explain what the old code does. We can also work without it.
- **People:** check those explanations. When old and new disagree, they decide which one is right. They also decide when to switch.

## What you get

- A description of the system as it is: its parts, how data moves and where the risks are
- The old and new systems connected, with clear steps for records that failed to go through
- The replaced features, and the results of checking them against the old data
- A field-by-field data map, installation instructions and the steps for going back

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

- While both systems run, orders, stock and amounts have to match item by item. Any difference needs an explanation.
- We cut the connection on purpose. Does someone get an alert? After it comes back, is any order lost or counted twice?
- We follow the written steps and go back to the old system once, to prove it can be done.
- People who know the old system do a full day’s work in the new one, to confirm nothing is missing.
- Features used only at the end of the month or the year get a real run too.

The standard for each one, and how long both systems run together, is written down before the work starts.
