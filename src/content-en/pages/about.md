---
title: About Qihang Labs
pageTitle: "About Qihang Labs: AI and custom software from Shenzhen, China"
description: Qihang Labs is a software team in Shenzhen, China. We build AI applications, custom software, integrations and data tools. See who does what, how we work and what we won’t do.
updated: 2026-12-24
heading: Understand the problem first. Then write the code.
intro:
  - We turn business problems into software people actually use. That can mean an AI application, a custom system, a connection between systems you already have, or a report nobody has to put together by hand.
  - Some jobs suit AI. Some need ordinary software. Some are cheaper to solve with a product you can buy today. We sort that out with you before anyone starts building.
company:
  city: Shenzhen, China (UTC+8)
  scope: AI applications, custom software, system integration and support, data work
  note: "“Yuzhou” in our legal name means “universe”. We make software and have no connection to the aerospace industry."
naming:
  title: What the name means
  parts:
    - word: Qihang
      text: Say “chee-hahng”. It means “to set sail”, which is why there are two sails in our logo.
    - word: Labs
      text: This is how we work. Try it, look at the result, then decide what comes next.
  line: [Prove it small., Then set sail.]
  text: Every project starts with one specific task. Once it clearly helps, we turn it into a system people use every day.
proof:
  title: Check us out before you talk to us
  text: You don’t have to take our word for it. Open any of these.
  cards:
    - kind: Code
      title: An open-source admin system
      text: Our team members maintain it. The code, documentation and test reports are all public. It is not a company product. It is there so you can see how we write software.
      path: /projects/fastapi-react-admin/
    - kind: Projects
      title: "{{cases}} project write-ups"
      text: Led by core members of our team. Each one explains what was hard, how it was solved and what was delivered.
      path: /projects/
    - kind: Use cases
      title: "{{scenarios}} common problems"
      text: Problems we hear from clients and how we solve them. What AI does, what people do, how we test it and when not to bother.
      path: /scenarios/
    - kind: Answers
      title: Cost, source code and support
      text: What decides the price, who owns the code and what happens after launch.
      path: /faq/
roles:
  title: Who does what
  text: At every step, you know what we are doing and what we need from you.
  steps:
    - title: First conversation
      us: We tell you whether the problem is worth solving, and whether it needs AI, ordinary software or an off-the-shelf product.
      you: Tell us how you do it now and where the time goes. No plan needed, and please leave out anything confidential.
    - title: Small trial
      us: We try one specific task and give you the results, including what didn’t work.
      you: Give us real examples with personal details removed, and agree with us on what counts as working.
    - title: Build
      us: We write down the scope and the tests, then build in stages you can click through.
      you: Name one person who knows the work and can make decisions. They try each stage and tell us what is off.
    - title: Test and sign off
      us: We go through the written tests one by one. Anything that fails is fixed and tested again.
      you: Use it the way you work on a normal day, then confirm the results.
    - title: Support
      us: We fix problems, make updates and answer questions. The documentation is clear enough for someone else to deploy the system.
      you: Keep the accounts in your own name. The support period, response times and cost are in the contract.
ways:
  title: How we do things
  text: A few rules we hold ourselves to.
  cards:
    - title: Watch the work first
      text: Following one form from start to finish tells us more than an hour of slides. We ask about the odd cases, because software usually gets painful when there is nowhere to put them.
      rows:
        - { name: Normal delivery, value: Has a field, tone: ok }
        - { name: Arrived before order, value: No field, tone: warn }
        - { name: Two items short, value: No field, tone: warn }
    - title: You can check every AI answer
      text: Answers show their source. Changes to data are confirmed by the person who asked, and logged.
      rows:
        - { name: Answer, value: Two-year warranty }
        - { name: Source, value: "Manual, page 12", tone: ok }
        - { name: Edit a record, value: Waiting for you, tone: warn }
    - title: If we aren’t sure, we test
      text: We run a small trial on real examples. Before it starts, we write down what counts as a pass and when we would stop.
    - title: Tests before code
      text: What “done” means is written down before the build starts. At the end, we check it line by line.
    - title: Programs do the math
      text: We don’t let AI add up totals, work out percentages or reconcile accounts.
    - title: We plan for the day you leave
      text: Accounts stay in your name, and the documentation is written for a team that has never met us. What happens to the source code is settled in the contract.
    - title: We say when we don’t know
      text: If we haven’t tested it, we won’t say it works.
  more:
    title: See how a project runs
    text: Three places to start from, and what happens at each of the five steps.
abilities:
  title: What we can do, and what we use
  text: First, what you can hire us for. Then the technical skills of our core team. Where there is a link, you can check it in the open-source project.
  services:
    - { service: ai, text: "Answers from your own files, reading paperwork, contract checks, and agents that look things up and get work done" }
    - { service: software, text: "Approvals, stock, orders and work tickets, with access set by role and by data" }
    - { service: app, text: "Apps for customers, stores, field staff and fixed workstations" }
    - { service: integration, text: "Moving data between the systems you have, and bringing in data from machines" }
    - { service: data, text: "Cleaning, combining, reports and dashboards" }
    - { service: legacy, text: "Finding out what you have, backing it up, replacing it step by step and keeping it running" }
limits:
  title: What we don’t do
  text: Better to say so now than to waste your time.
  cards:
    - title: Get around another system’s limits
      text: If its owner doesn’t allow us to take the data, we don’t look for a way around it.
    - title: Let AI make the decision
      text: Whether to sign a contract or pay an invoice is up to a person.
    - title: Promise AI accuracy up front
      text: Until we have seen your data, any number would be a guess.
---

### AI applications and search

AI acts with the permissions of the person using it. [It previews every change, and that person confirms it](https://yile2020.github.io/fastapi-react-admin/en/features/ai-assistant/). We split documents by their structure and search them by meaning and by keyword, so each answer has a source. Long conversations are condensed to keep usage under control.

### Back end, access and approvals

We write back ends in Python or Java. [Each person sees only the data they should](https://yile2020.github.io/fastapi-react-admin/en/features/data-permissions/), and [approval flows can be built in the browser](https://yile2020.github.io/fastapi-react-admin/en/features/approval-workflow/). We also build single sign-on and [signed APIs for other systems](https://yile2020.github.io/fastapi-react-admin/en/features/open-api/). When a task or message fails to reach another system, it can be sent again.

### Web, desktop and mobile

We use React or Vue for web apps, and we also build mobile web pages, [desktop apps and phone apps](https://yile2020.github.io/fastapi-react-admin/en/features/clients/). The phone app in the open-source project has not been formally released yet.

### Data and charts

We work with [PostgreSQL, SQL Server and MySQL](https://yile2020.github.io/fastapi-react-admin/en/features/databases/). When there is a lot of data, we tune the queries and the caching. We build charts, 3D displays, relationship maps with many nodes and very large tables.

### Deployment and testing

We deploy in containers, and every code change is checked and built automatically. Tests run in a real browser, and [the test report is public](https://yile2020.github.io/fastapi-react-admin/e2e/) (test names are in Chinese).
