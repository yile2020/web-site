---
title: Nobody knows whose desk the form is on
pageTitle: Approval workflow software for purchases and leave
description: Paper forms wait for signatures, and one business trip stops everything. Move leave, purchase and payment requests online, so each goes to the right person and late ones trigger a reminder.
dept: Approvals
who: Companies where one form needs several signatures and the people who sign travel a lot
services: [software, app]
order: 4
problem: Paper forms go from desk to desk. Approvals given in chat are hard to find later, and everything stops when someone travels.
approach: Settle the rules and exceptions first, then put the steps online. Each request finds its approver, can be approved on a phone, and triggers a reminder when it waits too long.
deliverables: The forms and their steps, approval on a phone, connections to the systems you already have, and a guide to changing the steps.
acceptance: We run your real past forms through it again. Every one has to reach the right person, and we rehearse the exceptions one at a time.
updated: 2026-12-24
story:
  picture: A request form moves along a track to Finance by itself, while the person who sent it can see where it is
  trouble:
    - title: Walking a form around the office
      text: Knock on a door, wait for a signature, find the next door.
    - title: One business trip, and everything stops
      text: The form sits on a desk for a week. Nobody can say where it is.
  solve:
    - title: First, agree who approves how much
      text: Decide who steps in when someone is away, too.
    - title: The form finds the right person
      text: The amount decides where it goes. Nobody has to ask around.
    - title: Approve it from a phone
      text: Open the attachment, tap once, done. An airport works as well as a desk.
    - title: Waiting too long? It sends a reminder
      text: The person who asked can check where the request is at any time.
  before:
    - Three signatures mean three trips
    - Someone said yes in a chat, and at month end you scroll back to find it
    - New people don’t know who can approve what
  after:
    - Requests follow the rules you set
    - You can see who approved what, and when
    - Open a request and see which step it has reached
  fit:
    - One form needs several people to sign it
    - The people who approve are often out of the office
    - At month end, someone hunts for proof one form at a time
  unfit:
    - The office software you have includes approvals, and they do the job
    - There are only a few of you, and asking across the room works
    - People still disagree about who approves what. Settle that in a meeting first. Software can’t decide it for you
  prepare:
    - Real forms from the past few months, a dozen or more of each type
    - Your current list of who can approve what. If there isn’t one, we write it together first
    - Who works in each department, and who is in charge
    - One person with the authority to set the rules, not just someone who is good with computers
---

Members of our team maintain an [open-source project](/projects/fastapi-react-admin/) that already has the common parts: sending a request, splitting by condition, several approvers, returns, late reminders and passing on the work of someone who leaves. You can try drawing your own steps on its demo site.

## How it works, step by step

1. **We collect real forms before drawing anything.** We look at who actually approved the last few months of them. It is often not what the policy says. You settle the difference before launch.
2. **We list every exception.** What if the approver is traveling? What if the person asking is also the person in charge? How do you undo a wrong approval? If the amount changes, does the request start over?
3. The form shows only what the approver needs. Anything another system already knows is filled in, so nobody types it twice.
4. The amount, department and type decide the route. Nobody has to choose an approver.
5. Approvers open attachments and approve on a phone. A late request gets a reminder first. You decide if it should ever be approved automatically. For payments, we advise against it.
6. Approval starts the next job, such as creating the payment form, so nobody copies it out again.

## What the software does and what people do

This is mostly ordinary software. AI can help at the edges, and it works without it:

- **Software:** finds the approver by your rules, sends reminders and keeps the record. It fills in what is already known and shows the approver the budget and past prices.
- **AI, if you want it:** fills in the form from an invoice or attachment and points out what is different from last time.
- **People:** set the rules, check the form before sending it, and decide yes or no.

## What you get

- The types of forms we agreed on, each with its approval steps
- A place to approve them on a phone
- Connections to finance, purchasing and similar systems
- A guide to changing the steps, and to passing on the work when someone leaves

Whether you receive the source code, and who owns it, is written into the contract before work starts.

## How we test it

- Run real past forms through again. Each one has to reach the right person.
- Deactivate one approver and see where their requests go. None may slip through without approval.
- Try an amount exactly on the limit and check which way it goes.
- Change the steps while a request is under way. That request should carry on as before.
- Look up a form from six months ago. You should see who approved it, when, and what they wrote.
