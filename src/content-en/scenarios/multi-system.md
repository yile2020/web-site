---
title: One order, typed into three systems
pageTitle: Online store, warehouse and accounting integration
description: Store, warehouse and finance each keep their own records, so orders get typed three times and you sell things you don’t have. We connect them, catch duplicates and compare the records daily.
dept: Orders
who: Companies that take orders, ship goods and keep the books in three separate systems
services: [integration]
order: 8
problem: Every order is typed three times. Stock updates late, so you sell what you don’t have, and at month end the three systems disagree.
approach: Decide which system is right for each kind of data. Then connect them one step at a time, retry what fails and compare the records every day.
deliverables: The connections, a field map, a page for handling failures and a daily comparison.
acceptance: We rehearse duplicates, orders arriving out of sequence and a lost connection. Nothing may be counted twice or lost. Then we compare the records day after day, and every difference needs a reason.
updated: 2026-12-24
story:
  picture: Pipes connect three small buildings, the store, the warehouse and finance. An order travels through the pipes by itself
  trouble:
    - title: One order, copied three times
      text: The store has it. Someone copies it for the warehouse, then again for finance.
    - title: Sold, but not on the shelf
      text: The store still says “In stock”. The warehouse is empty. Someone has to call and apologize.
  solve:
    - title: Decide who has the final say
      text: For example, the store sets prices, the warehouse counts stock and finance tracks payments.
    - title: Enter it once, and the others update
      text: If the same order arrives twice, the system recognizes it and doesn’t count it again.
    - title: If it can’t get through, it tries again
      text: While the other side is closed, orders wait in line. If a few tries fail, a person is asked to look.
    - title: Compare all three every day
      text: If an order is missing, you see which one.
  before:
    - The same order is typed in three places
    - On busy days the typing falls behind, and you keep selling what you don’t have
    - At month end the systems are dozens of orders apart, and finding them takes two days
  after:
    - You enter an order once, and it reaches the other systems by itself
    - If an order doesn’t arrive, it is sent again. If that fails, someone is told
    - The records are compared daily, and you can see which order is missing
  fit:
    - Each system works well. They just don’t talk to each other
    - Several people type in the same order
    - Someone can decide which system has the final say
  unfit:
    - One of the systems is about to be replaced. Replace it first, then connect
    - One of them can’t connect to anything and nobody maintains it. That is a different problem
    - Your platform comes with a ready-made connector. Try that first and see if it is enough
  prepare:
    - The name, version, documentation and a test account for each of the three systems
    - A contact at each vendor, so we can ask whether connecting costs extra
    - Recent real orders, including cancellations, exchanges and combined orders
    - Someone who can decide which system has the final say
---

Is one of them an old system that can’t connect to anything? Read [the legacy system page](/scenarios/legacy-system/).

## How it works, step by step

1. **One table settles who has the final say.** For example:

   | Data | Who decides | The other two |
   |---|---|---|
   | Product names and prices | Store | Can see it, can’t change it |
   | Stock | Warehouse | Can see it, can’t change it |
   | Payments and invoices | Finance | Can see it, can’t change it |

   If two systems can change the same thing, sooner or later they will disagree.

2. **Connect one route first.** We start with orders going to the warehouse. It saves the most typing and is easy to check.
3. **Every order keeps one number for life.** When a duplicate arrives, the system recognizes it, and nothing ships twice.
4. **Save first, then send.** If the other system is down, orders wait in line and go through in sequence once it is back.
5. **Keep a little stock in reserve.** An update takes a few seconds to a few minutes to arrive. For fast sellers, it is better to show a few fewer in the store than to sell too many.
6. **Compare the records automatically every day.** We add up the orders and amounts in all three systems and list the order numbers that differ.

## What the software does and what people do

- **Software:** sends the data and retries when something fails. After a few tries it stops, says why and tells someone. Every day it compares the records and lists the orders that differ.
- **People:** fix the problem and press “Send again”. They find out why the numbers differ and decide which side is right. When there is a new product, they tell the software what each system calls it.

Everything follows fixed rules. No AI is needed.

## What you get

- The software that moves the data, and a page where you can check its status and send things again
- Two matching tables: what each field is called in the three systems, and which codes belong together
- The result of each daily comparison
- A checklist of what to test when any of the systems is upgraded

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

- Send the same order twice. The warehouse should have one.
- Deliver the cancellation before the order itself. The order should still end up canceled.
- Shut down the warehouse system for a while and start it again. Every missed order should arrive, once.
- Ship part of an order, then refund part of a payment. The amounts should match in all three systems.
- Compare the records for a period of time. Every difference should have an explanation.
