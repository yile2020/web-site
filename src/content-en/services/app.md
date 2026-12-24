---
title: Mobile and desktop apps
pageTitle: Custom mobile and desktop app development
description: Apps for customers, store staff, field crews and fixed workstations. How to choose between a web page, a phone app and a desktop program, and what to test before launch.
summary: Apps for customers, stores and field crews. We help you pick the right kind before building anything.
order: 3
updated: 2026-12-24
---

## When it fits

- Customers want to place orders and check progress without calling you.
- Your people work in a warehouse, on a job site or at a customer’s location, with no computer nearby.
- A workstation has to talk to a printer, a barcode scanner or a card reader.

## Which kind do you need?

| Kind | Good for | Not good for |
|---|---|---|
| Mobile web page | Occasional use. Tap a link and it opens | Notifications and offline work |
| Phone app | Staff who use it every day and need offline work, notifications or background location | Something people use two or three times a year. They won’t install it |
| Desktop program | A fixed workstation with a printer or card reader, where labels should print without a pop-up | People who move around, or a mix of very different computers |
| Mini program inside WeChat | Reaching customers in China, who can open it without installing anything | Customers elsewhere, and complex office work. The platform limits what it can do |

If a web page will do the job, start with a web page. Every extra version is one more thing to maintain.

## How we work

1. Find out where it will be used, by video or in person. Light, signal, gloves, one hand or two: these decide how big the buttons are and whether it has to work offline.
2. Put only the jobs people do on the move into the app. Settings and bulk edits stay on the computer.
3. Share one set of accounts, permissions and data with your office system.
4. Think offline through early. What can people do without a signal? If two people change the same record offline, whose version counts?
5. Prepare the app store paperwork from day one, not after the app is finished.

## Getting into the app stores

Apple and Google review apps before they go live. Neither you nor your developer decides how long that takes or whether the app passes, so leave room in the schedule. Google says some reviews can take [seven days or longer](https://support.google.com/googleplay/android-developer/answer/9859751).

Open the accounts early too. To enroll a company, Apple [asks for](https://developer.apple.com/programs/enroll/) a legal entity, a D-U-N-S business number and a person with the authority to sign for the company. Mini programs go through a separate review and registration in China.

## What you get

- A release version people can install or open
- Store and notification accounts, all in your company’s name
- The store listing material, the facts your privacy notice needs, and a list of every phone permission the app asks for and why
- Instructions for releasing a new version and retiring an old one

How you receive the source code is written into the contract before work starts.

## How we test it

- Use the phones your people really carry, including the old one.
- Try a weak signal, no signal, switching apps and an incoming call. Half-finished work should still be there.
- Refuse location and camera access. Everything else should keep working.
- Update the server and open an old version of the app. It shouldn’t just crash.
- Print real labels and forms from the desktop program, then measure them.

## When to hold off

- There is no system or data behind it yet. An app is a front door, and it needs something to open onto.
- Nobody can say who will use it, or how often.
- You mainly want your name in the app store.

## Common questions

**Can you build once and run on every platform?** Partly. A lot of the code can be shared, but printing, notifications and permission pop-ups must be tested on each one. You save on building, not on testing.

**Have you done this before?** Here is what you can check for yourself today: the desktop and mobile code in the [open-source project](/projects/fastapi-react-admin/) our team members maintain. The desktop app has an installer. The mobile app has not been formally released, and the project page says how far along it is.

**Who should open the developer accounts?** Your company should, and then give us access to work in them. If the accounts belong to someone else, changing developers later gets painful.
