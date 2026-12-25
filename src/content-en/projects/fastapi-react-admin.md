---
title: fastapi-react-admin
description: "An open-source base for back-office systems, kept up by members of our team under the MIT license. See what it does for permissions, approvals and AI, and what is not finished."
summary: An open-source project maintained by members of our team. It is a base you can build a business system on, with sign-in, permissions, departments, approvals, files and notifications already in place.
label: Open source, not a client project
order: 1
services: [software, ai, app, integration]
source:
  repo: https://github.com/yile2020/fastapi-react-admin
  license: https://github.com/yile2020/fastapi-react-admin/blob/main/LICENSE
  languages: [Python, TypeScript]
updated: 2026-12-24
---

You can look at it before you read on:

- [Source code](https://github.com/yile2020/fastapi-react-admin), under the MIT license. It had 247 stars on GitHub on December 23, 2026
- [Live demo](https://fra.qihanglabs.com/sign-in). Sign in as `admin` with the password `123456`. Anyone can sign in, and the data may be changed or wiped at any moment, so don’t enter anything real
- [Documentation](https://yile2020.github.io/fastapi-react-admin/en/), covering deployment, development and each feature
- [Browser test report](https://yile2020.github.io/fastapi-react-admin/e2e/) (test names are in Chinese), updated after every run on the main branch

We checked this page against the main branch on December 23, 2026. Some of what it describes is newer than release v1.2.0.

## What problem it solves

The first weeks of building an internal system rarely go into your own business. They go into sign-in, departments, roles, approvals, file uploads and notifications. Every system needs them, and they come out much the same each time.

This project has those parts built, in one repository. A new system can start with the business itself.

## Each person sees only their own data

Most permission systems decide who can open a page. This one also decides which rows they see once it is open. In the same user table, a department manager sees only their own people and head office sees everyone.

You set the rules on screen. The server applies them to every query, so this is more than a hidden button. If the system can’t read a rule, it shows no rows at all.

![Data permissions page, with a list of data scopes on the left, the rules of the selected scope on the right and a warning above them about mixing AND and OR rules](../../assets/fastapi-react-admin/en/data-permission.webp)

Know the limits. If a person has several roles, the widest one applies. Data scopes control reading. For edits and deletes, the developer has to look the record up within the scope first, then change it. There is no ready-made option for “my department and everything below it”.

## Draw your approval steps in the browser

An administrator builds the form, draws the steps and publishes them without touching code. Steps can branch on a condition. For example, leave longer than 3 days needs one more approval. When several people approve, you choose whether one approval is enough, everyone has to agree, or they go in order. Requests can be reassigned, sent back, withdrawn or given an extra approver. There are reminders for late approvals and a way to pass on the work of someone who leaves.

Sometimes the system can’t find an approver. For each step you decide what happens then: reject the request, skip the step or send it to an administrator.

![Approval designer showing a leave request that goes to a manager, then to a second manager if it is longer than 3 days, with approver and timeout settings on the right](../../assets/fastapi-react-admin/en/workflow-designer.webp)

## AI works as you, and asks before it changes anything

The system makes a set of actions available to outside AI tools through [MCP](https://github.com/modelcontextprotocol/modelcontextprotocol), an open protocol for connecting AI tools to other systems. There are three rules:

1. **The AI acts as the person who is signed in.** Data you can’t see, it can’t see. Permissions you don’t have, it doesn’t have.
2. **You preview every change.** The AI can only make a request. The system answers with what would change and a confirmation link. Nothing runs until you sign in on the website and confirm. The link expires after 5 minutes and works once.
3. **Every call is logged.** Refused calls are logged too, separately from ordinary errors.

There is no AI action that deletes anything.

It has limits. AI access is off by default. The system has no chat window of its own, so you connect an outside AI tool. What the AI looks up is sent to that tool, so check its data terms first. Someone has to match the usernames on both sides by hand, and a wrong match means the AI acts for the wrong person.

## Large uploads pick up where they stopped

Files are uploaded in pieces. If the page reloads, choose the same file again and only the missing pieces are sent. Unfinished uploads are kept for 24 hours. If the same person uploads a file with the same name and content again, it is not sent twice. Files can be stored on the server or in any S3-compatible storage.

![File manager with categories such as images, documents and videos on the left, file thumbnails on the right, and the recycle bin and storage used at the bottom](../../assets/fastapi-react-admin/en/file.webp)

## Spreadsheets are checked before they are imported

Users, departments and data dictionaries (the lists of options used across the system) can be imported from a spreadsheet. The system checks every row first and tells you which ones have a problem. Nothing is saved until you confirm. You can also choose all or nothing, so one bad row stops the whole import.

![Preview of a department import with 6 rows, where 4 are ready to import and 2 are marked with a problem](../../assets/fastapi-react-admin/en/dept-import.webp)

## Databases and devices: where each one stands

| | Status |
|---|---|
| PostgreSQL | The default. The full set of server tests runs on every code change |
| SQL Server | The full set of server tests runs automatically. Tested on the 2022 version |
| MySQL | Supported, but not part of the automatic tests. The full set is run by hand when needed |
| Web | The main version, with every feature |
| Desktop | Installers for Windows, macOS and Linux. It can print without showing the print dialog. The installers are not code-signed yet, so your computer will show a warning when you install. The macOS version can’t update itself |
| Mobile | Native screens for approvals, notices, messages and more. **Not released yet**: no release has included an Android package, there is no iOS package, and most screens have only run on a simulator |

## How it is tested

The README lists more than 1,600 automated tests. They run against a real database and a real browser, not simulated ones. For permissions, dozens of accounts with different roles were signed in one by one to check which rows each could see.

These tests show that the features work as intended. They are not a third-party security audit. The project’s [security page](https://yile2020.github.io/fastapi-react-admin/en/getting-started/security/) says so too, and lists the known gaps. Response times and test conditions are on the [performance page](https://yile2020.github.io/fastapi-react-admin/en/getting-started/performance/). They were measured on a laptop, so don’t read them as server results.

## What this means for you

- **You don’t start from sign-in and permissions.** More of the time goes into your own business.
- **You can see it before you build.** Click through the demo to see how permissions are set and approvals are drawn. It tells you more than a proposal would.
- **You are not tied to one company.** The base is public code under the MIT license. Another team can read it and carry on.

Sometimes it is the wrong choice. If you only need a simple company website, or an off-the-shelf product already does the job, you don’t need this. If your company has standardized on other technology, that should come first. Write your [requirements list](/guides/requirements-checklist/) first, then decide whether and how to use it.

## Credits

The server side began as a fork of the open-source project [fastapi-best-architecture](https://github.com/fastapi-practices/fastapi_best_architecture). Thank you to its author and contributors. The interface and tools also use shadcn/ui, TanStack, Tiptap and other open-source projects. The full list is in the [README](https://github.com/yile2020/fastapi-react-admin#readme).

The screenshots on this page come from the same repository, are used under its MIT license and show demo data.
