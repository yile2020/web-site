---
title: Business software
pageTitle: Custom software for orders, inventory and approvals
description: Custom software for orders, stock, work orders and approvals. When to buy a product instead, how we settle roles and exceptions, what you receive and how you test it.
summary: Orders, stock, work orders and approvals in one system, with control over who sees and changes what.
order: 2
updated: 2026-12-24
---

## When it fits

- A spreadsheet goes around by email, and nobody is sure which copy is current.
- The same job gets typed into two or three programs.
- You tried an off-the-shelf product, but it can’t handle the way you price, schedule or bill.
- The team has grown, and you can no longer control who sees costs or who changes prices.

## Buy or build?

| What you need | What we’d suggest |
|---|---|
| Bookkeeping, time tracking, a standard CRM | Buy it. The rules are the same everywhere, and the vendor keeps up when they change |
| A process like everyone else’s, with a few different fields | Try a product that lets you add your own fields |
| A process that sets you apart, or that no product can handle | Build it |
| Several products, with people copying data between them | Start with [integration](/services/integration/). You may not need a new system |

## How we work

1. **Follow one order all the way through.** From the first call to the final payment, we note who does each step, what they look at and what they change.
2. **List the exceptions.** Returns, changed orders, customers who pay later, someone signing for a colleague. When people hate a system, it is usually because these have nowhere to go.
3. **Settle who can do what.** There are three questions. Can they open the page? Can they press the button? Which records can they see? The third is often forgotten. A sales rep, for example, may only need their own customers.
4. **Click through a prototype.** The people who will use it every day should try it, not just the manager.
5. **Launch in parts.** Start with the part people use daily. Add the next one when the first is running well.

Sign-in, departments, roles, approvals, files and activity logs turn up in nearly every system. The [open-source base](/projects/fastapi-react-admin/) our team members maintain already has them. If it suits your project, we can start there instead of from zero.

## What you get

- The system, installed, with your old data loaded
- A table of roles: what each one can see and change
- Instructions for each role, one page apiece
- Steps for installing, backing up and restoring

How you receive the source code, and who owns the copyright, is written into the contract before work starts.

## How we test it

- Take last month’s real paperwork and run it through from start to finish. The totals should match your books.
- Sign in once as each role. Check which records appear, not just which menus.
- Have two people edit the same order at once. Neither should silently overwrite the other.
- Search and export with your normal amount of data. An empty system is always fast.
- Look up a changed number. You should see who changed it, when, and what it was before.

There is a longer list in [How to test software before you sign off](/guides/acceptance-checklist/).

## When to hold off

- The process still changes every week. Get it working in a spreadsheet first.
- Departments disagree on how it should work, and nobody can make the final call.
- You hope the software will force people to change their habits. It can remind them. It can’t make them cooperate.

## Common questions

**Should we build everything at once?** We advise against it. Start with one part that is useful by itself, and you’ll find the wrong assumptions sooner.

**Will it work on a phone?** Web pages can be made to fit a phone. If you need barcode scanning, offline use or notifications, look at [mobile and desktop apps](/services/app/).

**What about the data in our old spreadsheets?** First decide what to bring over and what to archive. We check every row before loading it. Rows with problems go back to be fixed, so old mistakes don’t follow you into the new system.
