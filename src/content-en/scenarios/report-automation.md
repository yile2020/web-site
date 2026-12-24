---
title: The month-end report takes days
pageTitle: Month-end report automation with traceable numbers
description: Someone exports numbers from several systems, pastes them together, and two departments still disagree. We agree on the rules first, then build a report you can click back to the original records.
dept: Reports
who: Finance and sales teams whose numbers sit in several systems until month end
services: [data, integration]
order: 6
problem: At month end, someone exports numbers from several systems and pastes them together. Two departments report different figures and have to argue about which is right.
approach: Agree on how each number is counted. Then collect and add up the data every day, with every total linked to its original records.
deliverables: The counting rules in writing, software that builds the totals, the report pages and a list of exceptions.
acceptance: We recalculate months you have already closed, and every difference needs a reason. When data is missing, the report has to say so and not fill in old numbers.
updated: 2026-12-24
story:
  picture: Clicking the total on a report opens the figures for each team. Clicking a team opens the original packing slip
  trouble:
    - title: Carrying numbers around at month end
      text: Export from orders, stock and finance. Paste it all together. If that person is away, there is no report.
    - title: Two departments, two numbers
      text: Before anyone can use the report, they argue about who is right.
  solve:
    - title: Agree on how to count
      text: Do returns count? Which date do we use? It goes on one page, and both sides sign it.
    - title: The numbers add themselves up overnight
      text: If some haven’t arrived, a yellow label says so. Old numbers never fill the gap.
    - title: Click a number to see where it came from
      text: Open the total to see each team. Open a team to see the original packing slip.
  before:
    - Export from three places, then check and paste
    - Nobody remembers how last month was calculated
    - If the person who makes the report is away, it stops
  after:
    - The numbers are collected and added up every night
    - The rules are written down, and both sides accept them
    - If a number looks wrong, click it and see the original record
  fit:
    - You build the same reports from several sources every month
    - Two departments report different figures for the same thing
    - Finance and sales are willing to sit down and settle the rules
  unfit:
    - You can’t agree on how to count yet. Wait, because software can’t make that decision for you
    - The original numbers are entered carelessly or left out. Fix that first
    - You have one report from one source. A spreadsheet will do
  prepare:
    - The reports you use now with their formulas, and a note on anything changed by hand
    - The raw exports from a few months you have already closed
    - One person from finance and one from sales who can decide how things are counted
    - Permission to take the data out of each system
---

For an example of settling the rules, see “sales this month” on the [data and reporting](/services/data/) page.

## How it works, step by step

1. **We pick three to five reports people really read.** For each one we ask who reads it and what they decide with it. If nobody can say, it waits.
2. **The rules go on one page.** For each number: which date counts, what is left out and where it comes from. Finance and sales both sign.
3. **The data is collected every night.** Before that, the software checks whether today’s numbers are all there, and whether they have suddenly dropped by half.
4. **The rules live in the software, not in someone’s head.** Anything left out is listed, with the reason.
5. **Every total opens up.** From the total to a team, then to the records behind it.
6. **Closed months are locked.** Late entries are listed separately. Old numbers never change quietly.

## What the software does and what people do

- **Software:** collects the data, adds it up and works out the percentages. None of the arithmetic is left to AI.
- **AI can help:** it can point out that two different names may be the same thing, and draft comments from the finished numbers. You can also do without it.
- **People:** decide how things are counted, confirm which names match, check the comments and add the reasons.

Every number in a comment written by AI has to match the report.

## What you get

- The counting rules in writing, with a version number and the date they take effect
- Software that collects and adds up the data, and tells someone when it fails
- The reports we agreed on, with control over who sees what and export to a spreadsheet
- A list of exceptions, and how to handle them

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

- We recalculate a few months you have already closed and compare. A difference isn’t always a mistake, but each one needs a reason.
- We remove a day of data on purpose. The report should say “Data not in yet”.
- We run the same day twice. The result should be the same.
- You point at any total. It should open down to the original records.
- The person who normally makes the report uses the new one for a full month, without building another on the side.
