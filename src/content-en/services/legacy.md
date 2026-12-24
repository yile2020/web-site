---
title: Legacy systems
pageTitle: Legacy system modernization and maintenance
description: For an old system nobody maintains. We look and back up first, then you decide to keep it, add to it or replace it in parts. What we need from you and what upkeep covers.
summary: We study your old system and back it up. Then you keep it, add to it or replace it one part at a time.
order: 6
updated: 2026-12-24
---

## When it fits

- The original developer has disappeared, and the only fix anyone knows is a restart.
- The server or database is so old that it no longer gets security updates.
- You want one small feature, and everyone is afraid to touch the code.
- The system still does its job. You just need someone to look after it.

## We look first, then talk about work

Before taking anything on, we spend a short time finding out what is there, on terms we agree first. You get our conclusion, and then we both decide whether it makes sense to go on. This is what we check:

| What we look for | If it is missing |
|---|---|
| Source code that really builds the system you are running | We can look after what surrounds it, but not change its features |
| Access to the database | We can’t see where problems come from |
| Who holds the server, domain name and security certificate | Nobody can renew them, and one day the system stops |
| Backups, and proof that one has been restored | We fix this before touching anything else |
| Which features people really use | You pay to change things nobody needs |

We can still start with incomplete records. It just takes longer. If there is no source code and no database access, there is little we can do, and we’ll tell you so.

## Three paths, from small to large

1. **Stabilize it.** Add backups and monitoring, and change the default passwords. The features stay as they are.
2. **Add to it.** Build the new part beside the old system and connect the data. Touch the old code as little as possible.
3. **Replace it in parts.** Swap one area at a time. Old and new run side by side for a while, and the old part goes only when the numbers match.

Scrapping everything and starting over is risky and rarely the right choice. Those odd rules in the old system are often there because something once went wrong. Find out why before you remove them.

## What upkeep covers

- **Watching:** you hear about it early when a service stops, a disk fills up, a certificate is about to expire or a nightly job doesn’t finish.
- **Backups:** made on a schedule, and restored on a schedule to prove they work.
- **Updates:** security updates for the operating system, the database and other components, tried on a test copy first.
- **Accounts:** people who leave lose access promptly, and unused permissions are removed.
- **Records:** what changed, why, and how to undo it.

Service hours, response times and fees are written into the contract before work starts.

## What you get

- A plain description of the system: its parts, how data moves and where the risks are
- Installation and recovery steps that someone else can follow
- The finished changes, with old and new data compared
- A list of accounts, domain names and certificates, with expiry dates

## How we test it

- Restore a backup on another machine. You should be able to sign in, and the data should be right.
- Give the installation steps to someone new. They should get it running.
- Stop a service. See how long the alert takes and who receives it.
- While old and new run side by side, compare order counts and amounts every day.
- Go back to the previous version once, for real, to prove you can.

## When to hold off

- The original vendor still supports it at a price you can live with. Stay with them.
- You are retiring the system within a year. Keep backups, fix the security problems that matter, and leave the rest.
- Nobody knows who has the right to change it. The code may belong to a former supplier, with a contract that says nothing about changes. Sort that out first.

## Common questions

**Will the business have to stop?** Usually for a short time at the moment of the switch. We rehearse it and do it when things are quiet. How long it takes is something we can only tell you after looking at the system.

**Can you just maintain it, without changing it?** Yes. That is the first path above.

**How do we know whether to fix it or replace it?** Ask three things. Does it still get security updates? How long does a small change take? Does anyone understand it? If all three answers are bad, think about replacing it.

To see one way of doing it, read the use case on [an old system that still runs but can’t be changed](/scenarios/legacy-system/).
