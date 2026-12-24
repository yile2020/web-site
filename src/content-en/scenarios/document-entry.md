---
title: Orders and packing slips typed in by hand
pageTitle: AI order entry from PDFs, photos and spreadsheets
description: Every customer sends a different form, and someone types each one in. AI reads spreadsheets, PDFs and photos, compares them with your records and flags what looks wrong. A person confirms.
dept: Order entry
who: Order desks with many customers, each sending paperwork in its own format
services: [ai, data]
order: 2
problem: No two customers send the same form. Someone types in every line, and a mistake often shows up only when the goods go out.
approach: The system reads the form, compares it with your records and flags anything odd. A person checks it before it is saved.
deliverables: Pages for uploading and checking, a connection to your current system, the test paperwork and the results.
acceptance: We test with real paperwork the system hasn’t seen and score each field. Wrong readings that were not flagged are counted separately. Both have to reach the agreed mark.
updated: 2026-12-24
story:
  picture: A robot has copied an order into a clean table. The quantity doesn’t match past orders, so that row has a yellow note, and a clerk is about to check it
  trouble:
    - title: A pile of orders, no two alike
      text: Spreadsheets, printouts, photos from a phone. Someone types them in, one by one.
    - title: One extra zero
      text: 10 became 100. Nobody noticed until the boxes were stacked up.
  solve:
    - title: AI types it in first
      text: It reads spreadsheets and photos, and shows where on the original each value came from.
    - title: It compares with past orders
      text: Do you sell this item? Is the price close? Is the quantity ten times the usual?
    - title: Anything odd gets a yellow note
      text: The row that doesn’t match is marked, and it waits for a person.
    - title: A person checks, then it’s saved
      text: Someone looks at the amount, quantity and item number on every order.
  before:
    - Reading the original and typing in every line
    - Overtime on the days when the orders all arrive together
    - A typo comes to light when the warehouse is already packing
  after:
    - AI does the typing, and a person checks it
    - Anything that doesn’t match is marked before it is saved
    - The original is stored with the record, so you can look it up later
  fit:
    - You get a lot of paperwork, and every customer has their own format
    - You already have lists of products, customers and prices to compare with
    - Someone is willing to look over every form
  unfit:
    - You only get a few forms, and typing them takes no time
    - Your big customers can send the data electronically. That is more accurate, and nothing has to be read
    - The handwriting is so bad that your own people have to call and ask. Fix the form first
  prepare:
    - Some samples of every format, with anything confidential removed
    - What was typed in for those samples at the time, to use as the right answers
    - Your product and customer lists, as spreadsheets
    - An answer to one question. Can another program add orders to the system you use now?
---

If your big customers can send you data directly, look at [system integration](/services/integration/) first.

## How it works, step by step

1. We collect paperwork from each customer: clean copies, crooked ones and blurry ones. We start with the few customers who send the most.
2. We agree which fields to read: customer, item number, quantity, unit price, due date. If nobody uses a field, we leave it out.
3. Each copy is compared with your records right away. Does the item number exist? How far is the price from your quote? Is the quantity ten times the usual?
4. On the checking page, the original is on the left and the copy is on the right. Anything that doesn’t match is marked. Click it to see where it sits on the original.
5. Only after a person confirms does it go into your current system. The original is stored with it.
6. If the same form is uploaded twice, the system has to notice.

Spreadsheets, and PDFs where you can select the text, are read directly by a program. That is usually more accurate than reading a picture. Only photos need text recognition.

## What AI does and what people do

- **AI and ordinary code:** copy the fields, show where each one came from, compare them with your products, customers and prices, and pick out what looks wrong.
- **People:** deal with the marked rows. They also look at the amount, quantity and item number on every form before confirming.
- **A new customer with a new format:** it is read the general way first, and a person checks more of them. Then we decide whether that format needs its own setup.

## What you get

- Pages for uploading paperwork and checking it
- A connection to the system you use now, with clear steps for forms that failed to go through
- The test paperwork, with how many of each field were right and wrong
- Instructions for adding a new format

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

We use a batch of real paperwork the system has never seen. We score it field by field, because one overall accuracy figure hides too much:

- Amounts, quantities and item numbers each get their own score
- **Wrong and not flagged** is counted separately. These mistakes matter most, because the person checking has relaxed
- For the same batch, including the time spent checking, how much time is saved compared with typing?
- If a form is uploaded twice, is it recorded twice?
- If we upload a picture that has nothing to do with orders, does it make something up?

The pass mark for each one is written down before the work starts.
