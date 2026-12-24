---
title: The clause that wasn’t in the contract
pageTitle: AI contract review against your own checklist
description: Contracts keep coming, and a busy reviewer can miss the one that matters. AI checks each one against your own checklist and shows where it found every clause. A person makes the call.
dept: Contract review
who: Companies with new contracts every week and a reviewer who has another job to do
services: [ai]
order: 3
problem: Contracts and bid documents keep piling up. Reviewing them depends on one person’s experience, and on a busy day things get missed.
approach: Turn what your reviewer knows into a checklist. AI goes through each contract, marks where it found every item, and flags what is missing or changed. A person judges.
deliverables: The checklist, a review page that shows it beside the contract, a comparison of two versions, and the test results.
acceptance: We test with old contracts you have already reviewed and count how many of the known problems it misses. Misses and false alarms are counted separately.
updated: 2026-12-24
story:
  picture: A robot checks a contract against a checklist and marks the late fee as missing. The reviewer makes the decision
  trouble:
    - title: The pile keeps growing
      text: Contracts come in every week, on top of your other work. The last few get a quick look.
    - title: You sign, then see what’s missing
      text: A wrong clause is easy to spot. A clause that isn’t there is not.
  solve:
    - title: Write down what your expert checks
      text: Payment days, renewal, late fees. For each one, say what counts as a problem.
    - title: AI goes down the list
      text: Each item it finds gets a check mark and a clause number.
    - title: Missing or changed? It gets a flag
      text: Missing items stand out. So does any line that differs between two versions.
    - title: You decide whether to sign
      text: AI never says yes or no. If you’re not sure, ask a lawyer.
  before:
    - Reading every page and relying on memory
    - The last few in the pile get a quick look, and things slip through
    - The other side says it changed one small thing, and you have to go and find it
  after:
    - Every item on the checklist gets a result
    - Missing and changed clauses are flagged first
    - One click takes you to the exact wording
  fit:
    - You see many contracts, and they are mostly the same few types
    - Someone can explain what counts as a problem
    - You are willing to write that down and improve it over time
  unfit:
    - You only get two or three a month. Reading them yourself is quicker
    - Every contract is a new type, so there is nothing to build a checklist from
    - You want it to say “sign” or “don’t sign”. That decision shouldn’t be left to it
  prepare:
    - One type of contract to start with. Don’t begin with purchasing, employment and leases all at once
    - A few dozen contracts you have already reviewed. You can black out names and amounts
    - A reviewer who can explain what counts as a problem
    - A decision on whether contracts may go to an outside AI service. If they can’t, we first check whether the AI can run on your own server
---

This helps a person check more thoroughly. It doesn’t give legal advice, and it doesn’t replace a lawyer. If you plan to share contracts with us, read [How do we give you our data?](/faq/#sharing-data) first.

## How it works, step by step

1. **We write down what your reviewer knows.** What is the longest payment period you accept? Is there a cap on penalties? Where are disputes settled? Does it renew by itself? For each item, we note what counts as a problem.
2. AI checks the contract against the list, one item at a time. There are only three results: meets it, doesn’t meet it, or missing. Each comes with the original wording, and one click takes you there.
3. **“Missing” gets extra attention.** A clause that was left out is harder to notice than one that is wrong.
4. Two versions are compared automatically and every change is listed. Ordinary software does this part, not AI, so that nothing is skipped.
5. The reviewer confirms each item and corrects the wrong ones. We keep the corrections and use them to improve the checklist.

## What AI does and what people do

- **AI:** gives a result for each item, with the original wording, and marks legal questions it isn’t sure about.
- **Ordinary software:** compares two versions character by character.
- **People:** decide whether a clause is acceptable and what a change means. Legal questions go to a lawyer.
- **To sign or not:** AI gives no opinion. The person in charge decides.

## What you get

- A checklist for each type of contract, which you can edit yourselves
- A review page with the contract on the left and the results on the right
- A way to compare two versions of a contract
- The old contracts we tested with, the results, and a guide to keeping the checklist current

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

We use a set of old contracts that people have already reviewed:

- How many of the known problems did it catch? **We list every one it missed**
- How often does it flag something that is fine? Too many false alarms, and people soon stop looking
- Does it point to the right place in the contract?
- If we delete an important clause on purpose, does it notice?
- Scanned contracts and contracts with selectable text are scored separately
