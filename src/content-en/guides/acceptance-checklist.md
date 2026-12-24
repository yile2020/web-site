---
title: How to test software before you sign off
description: A checklist for testing custom software before you accept it, covering features, speed, security, backups and handover. Includes AI features and what to do with problems you find.
conclusion: Write the tests before development starts, not after the software is finished. When you test, run real work through it, step by step. Then check that the documents, accounts, backups and source code would let someone else take over.
order: 3
services: [software]
published: 2026-12-23
updated: 2026-12-24
---

## Why the tests come first

Leave the tests until the end and you will have an argument. One side says “Nobody mentioned that.” The other says “That was obvious.” If you write down how each feature will be checked before the work starts, you find those gaps while they are still cheap to fix.

If you want a full list of things to consider, [ISO/IEC 25010](https://webstore.iec.ch/en/publication/90024) is the international standard that sorts software quality into nine areas. It is useful as a prompt. You and the developer still have to agree on your own pass marks.

## The checklist

### Features

- Take real work through the whole process. Opening each page and looking at it is not a test.
- Make mistakes on purpose. Leave a field empty, submit twice, paste in far too much text, lose the connection halfway.
- Sign in once as each role, and make sure nobody sees what they shouldn’t.
- If old data was moved over, compare the number of records and check a sample of them closely.

### Speed

- Test with your real number of users and records. An empty system tells you nothing.
- Compare the result with the response times in your contract.

### Security and backup

- The starting passwords have been changed, and the test accounts are gone.
- Someone has restored a backup, for real, and the data came back.
- There is an activity log that shows who changed what.

### Handover

- **Documents:** installation steps, user instructions and fixes for common problems.
- **Accounts:** servers, domain names, app stores and outside services are all in your company’s name.
- **Source code:** if the contract includes it, install the system again from the code and the documents. It should run.
- **Open-source parts:** a list of what was used and the license for each.

Check the contract for who owns the copyright. If it doesn’t say, don’t assume it is you. In the UK, for example, a commissioned work [belongs first to whoever created it](https://www.gov.uk/guidance/ownership-of-copyright-works) unless you agreed otherwise in writing.

## Test AI features differently

Ordinary software does the same thing every time you press the same button. AI may not, so it needs its own test:

- Use real examples with the right answers written down. None of them should have been used while the AI was being tuned.
- Count right, wrong and “couldn’t answer” separately. One overall accuracy figure hides too much.
- Look hard at answers that are wrong but sound certain.
- Ask the same question several times and see whether the answer holds.
- Ask about something that isn’t in the files. It should admit it doesn’t know.

[How to run an AI pilot](/guides/ai-pilot/) covers how many examples you need.

## When you find problems

| Level | Example | What to do |
|---|---|---|
| Serious | Lost data, wrong amounts, the main process can’t be completed | Fix it and test again before you sign |
| Moderate | A filter doesn’t work, but there is another way to get the result | Agree on a date for the fix and write it on the sign-off sheet |
| Minor | Typos, misaligned text | Put them on one list and fix them together |

Put these levels in the contract, along with which kinds can still be open when you sign. Treat the table as a starting point and adjust it to your business.

## What goes on the sign-off sheet

- The version you tested and the date
- The result of every test: passed, failed or not tested
- Open problems, who will fix each one, and by when
- Signatures from both sides

If something wasn’t tested, write “not tested”. Don’t count it as a pass.
