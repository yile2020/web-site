---
title: The machine has the data, but someone still writes it down
pageTitle: Machine data collection and downtime alerts
description: Readings copied onto paper won’t tell you a machine stopped overnight. We collect them from machines, meters and sensors, show them on a screen and alert someone when a number looks wrong.
dept: Shop floor
who: Workshops that read meters by hand and keep machines running at night
services: [integration, data]
order: 7
problem: Someone writes down the readings on a schedule. When a machine stops, nobody can say for how long, and there is no data to look back on.
approach: Start with one machine. We only read from it and never control it. Readings are stored on site first, so a network failure leaves no gap.
deliverables: The program that collects the readings, a list of what each one means, a dashboard, alert rules and a manual for the site.
acceptance: We compare the system with the machine’s own display, reading by reading. Then we unplug the network, plug it back in, and check that the gap is filled.
updated: 2026-12-24
story:
  picture: A small box beside a machine reads the gauge and draws the readings as a line, while the equipment manager looks on
  trouble:
    - title: Walk over, write it down
      text: Every so often, someone does the rounds and notes the temperature and pressure on paper.
    - title: It stopped at night, and nobody knew
      text: You find out in the morning. How long it was down is a guess.
  solve:
    - title: Try one machine first, read only
      text: A small box reads the gauge. It never touches the controls.
    - title: The readings record themselves
      text: Nobody has to walk over, and and the times are regular.
    - title: Network down? Readings wait
      text: The box keeps them. When the network is back, it sends them in order.
    - title: Something looks wrong? Someone gets an alert
      text: Start with the two or three that matter most. A person still goes and deals with it.
  before:
    - Someone does the rounds and writes on paper
    - A machine stops at night, and you find out in the morning
    - To check an old reading, you dig through a filing cabinet
  after:
    - Readings are recorded automatically, and you can look any time
    - If a machine stops or runs too hot, someone gets an alert
    - You know when it stopped and for how long
  fit:
    - Your machines have a gauge, a screen or a port we can connect to
    - They run at night, when nobody is there
    - Someone who knows the machines can walk us around the site
  unfit:
    - The machines are about to be replaced
    - One reading a day is enough. Writing it down costs less
    - The machines are too old to have a port. They would need added sensors, so work out first whether that is worth the money
  prepare:
    - A list of the machines, with their manuals and controller models
    - Contact details for the manufacturers. Some must agree before anyone reads the data, and it can affect the warranty, so ask first
    - Someone who knows the machines to go with us, and times when they can be stopped
    - Who runs the workshop network, and whether the machine network may connect to the office network
---

Starting or stopping machines from a distance affects people’s safety. It needs its own assessment and isn’t part of this.

## How it works, step by step

1. **We visit the site and make a list.** Which models are there? Who made the controllers? Is there a port? Do you still have the manuals? This step usually tells us whether we can connect at all.
2. **We connect one machine.** We pick one with a complete manual that you can afford to stop for a while. Once a few readings come through, we talk about the rest.
3. **We read and never write.** The program sends nothing to the machine.
4. **We store readings on site first.** Workshop networks often drop. Readings stay on a small computer on site and are sent when the network is back.
5. **We use one clock.** Every machine’s clock is a few minutes off. We time all readings by the same clock, or you couldn’t compare one machine with another.
6. **We start with a few alerts.** Two or three that someone will act on. If alerts go off dozens of times a day, people soon ignore them.

## What the software does and what people do

- **Software:** takes readings at a set interval and stores them. It sends an alert when a number goes outside its limits, and notes when a machine stops and starts again.
- **People:** decide what to read, how often, and what the limits are. They go and deal with problems, and they pick the reason for each stop: changing materials, a fault or a break.

There is no AI here. First, get accurate readings and enough of them. If you later want to spot faults before they happen, you will need a history with the causes marked. That is why it pays to start noting the reasons now.

## What you get

- The program that takes the readings, and the setup of the small computer on site
- A reference list: which machine and which point each number comes from, and its unit
- A page with live readings and past charts, which you can export
- The alert rules, and who gets each alert
- A site manual: what to do when you replace a machine, replace the small computer or lose the network

Who buys the hardware, and whether you receive the source code, is written into the contract before work starts.

## How we test it

- Stand at the machine and compare each number. The readings and units should match.
- Unplug the network for a while, then plug it back in. The missing readings should fill in, in the right order.
- Cut the power to the small computer and turn it on again. It should start recording by itself.
- Set off an alert on purpose and time how long it takes to reach someone.
- The machines should run as usual while readings are taken. The person in charge of them signs to confirm it.
