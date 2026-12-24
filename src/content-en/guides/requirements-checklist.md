---
title: How to write software requirements
description: Ten things to write down before you ask a developer for a quote, in plain language. Includes examples of how to describe “done”, plus source code and personal data terms for the contract.
conclusion: You don’t need a technical plan. Write down who will use it, how the work is done today, what version one must have and how you will know it is done. Settle source code and personal data in the contract before you sign.
order: 2
services: [software]
published: 2026-12-23
updated: 2026-12-24
---

## Describe today before you describe the software

Say “we need an order management system” to ten developers and they will picture ten different things. Something like this gives them a job they can estimate:

> We get about 60 orders a day. Customers send them by chat or email. Two people type them into a spreadsheet, then print them for the warehouse. Orders get missed, and we usually find out when the customer calls.

Include how many, how often, who handles it and what tends to go wrong. If you don’t know a number, give a range and say it is a guess.

## The ten-point list

Copy these headings into a document and write a few lines under each.

### 1. Purpose

The problem you want to solve, and what will be different afterwards.

### 2. Who uses it

Each role, how many people are in it, and whether they work on a computer or a phone.

### 3. How it works today

The steps from start to finish. For each one, who does it and with what tool.

### 4. Must-haves for version one

The features you can’t work without.

### 5. Later

The features you want but can wait for. Keep this list separate from the one above. If the budget runs short, you already know what to cut.

### 6. Systems to connect

The name of each system, who makes it, and any documents that explain how to connect to it.

### 7. Data

How many old records need to move over, and whether any of them contain personal information.

### 8. Permissions

Who can see, who can change and who can delete.

### 9. What “done” means

For every must-have, one check that somebody can really perform.

### 10. Time and budget

Any date you can’t miss, and a rough budget range.

## Write “done” so that you can test it

| What people write | The problem | Try this instead |
|---|---|---|
| It must be fast | How fast is fast? | A search over the past year of orders returns within 3 seconds (put your own number here) |
| It must be easy to use | Everyone feels this differently | A new employee can read one page of instructions and enter an order without help |
| It must support export | Export what, in what format? | Filter by date and customer, then export to Excel with the same columns as our current spreadsheet |

There is an international standard for writing requirements, ISO/IEC/IEEE 29148, if a large project needs something more formal. For a small project, the ten points above are enough to get an estimate.

## Put source code and copyright in the contract

Many buyers assume that if they paid for the software, they own it. Often they don’t. In the UK, for example, the first owner of a commissioned work is [whoever created it](https://www.gov.uk/guidance/ownership-of-copyright-works), unless you agree otherwise in writing. In the US, a transfer of copyright [has to be in writing and signed](https://www.law.cornell.edu/uscode/text/17/204) by the owner of the rights.

Getting a copy of the code and owning the copyright are separate things. The contract should answer four questions:

- **The code:** do you receive a copy?
- **Copyright:** who may copy it, change it or sell it?
- **License:** if you don’t own it, may you change it or hire someone else to?
- **Your data:** can you export it if you leave?

The law differs by country, so have a lawyer read this part.

## Put personal data in the contract too

If the system holds customer names, phone numbers or addresses, and a developer will handle them, write down what the data is used for, for how long, how it is handled and protected, what kinds of data are involved, and what each side must do. In some places this is the law. In the EU, for example, [Article 28 of the GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) requires a contract with anyone who processes personal data for you. Then check that the developer does what the contract says.

For testing, use data with the real names and phone numbers taken out wherever you can.

## Before you send it

- Give it to someone outside the company. Can they explain how your team works day to day?
- Check that every must-have has a test.
- Take out anything confidential. A first conversation doesn’t need it.
