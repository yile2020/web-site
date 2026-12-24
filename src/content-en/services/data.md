---
title: Data and reporting
pageTitle: Data cleanup, automated reports and dashboards
description: Messy spreadsheets cleaned up, and reports that run by themselves. How to agree on what each number means, trace it to its source and test it on months you have closed.
summary: Scattered spreadsheets and system data turned into automatic reports. Every number traces to its source.
order: 5
updated: 2026-12-24
---

## When it fits

- Every month-end, someone spends days exporting, pasting and checking.
- Two departments report the same number, and the numbers differ.
- Your old spreadsheets are all laid out differently, so the new system won’t accept them.
- Only the person who built the report can explain where a figure came from.

## Agree on the numbers before writing code

When a report is wrong, the arithmetic is rarely to blame. More often, two people mean different things by the same word. Take “sales this month”:

| What to decide | Two common answers |
|---|---|
| Which date counts? | The day it was ordered, or the day it shipped |
| Is tax included? | With tax, or without |
| Where do returns go? | Back in the month of the sale, or in the month of the return |
| What is left out? | Samples, internal transfers, test orders |

You decide. We write the answers on one page, and the report follows that page. If someone changes a definition later, the page changes first, with the date the new rule takes effect.

## How we work

1. **List the sources.** Where each set of data comes from, who enters it and how often it is updated.
2. **Keep the original untouched.** If the cleanup goes wrong, we can start again.
3. **Clean by written rules.** Dates, units and customer names all follow one format. Anything we can’t identify goes on a separate list. We don’t guess.
4. **Run it every day.** If a source is missing, the report says the data hasn’t arrived. It doesn’t quietly show yesterday’s number.
5. **Let people click through.** Click a total and see the records behind it.

## Where AI helps

One customer’s name spelled five ways, or useful details buried in a notes field: AI can suggest a match, and a person confirms it. Totals, percentages and year-on-year changes are plain arithmetic. Ordinary code does those, not AI.

## What you get

- Clean data, and a cleanup program you can run again
- Reports or dashboards, with each role seeing only its share
- The page of definitions, and a description of every field
- A list of records we couldn’t identify or weren’t sure about

## How we test it

- Recalculate a few months you have already closed. The results should match your books, and every difference should have an explanation.
- Start at a total and click down until you reach the original paperwork.
- Delete one day of source data and run it again. The report should warn you.
- Run the same data twice. The results should be identical.
- Give it to the person who makes the report today. They should no longer need their own version.

## When to hold off

- People still type whatever they like at the source. Fix that first. A dashboard only makes messy data look tidy.
- Nobody can say what decision the report is for.
- You have one spreadsheet, and a pivot table would do the job.

## Common questions

**Our data is inside someone else’s software. Can you get it out?** First see whether that software can export files or has an API. [System integration](/services/integration/) covers the options.

**Do we need a big wall screen?** Start with the few reports people look at every day. The wall screen can wait until the data is reliable.

**Do we have to send you our data?** Not always. We can work on your computer or server, or you can remove names and phone numbers before sharing. If personal data is involved, what we use it for, how we handle it and how long we keep it are written into the contract.
