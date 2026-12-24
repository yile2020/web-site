---
title: "Ontology: helping AI see how your business fits together"
description: A planned experiment. We want to draw customers, orders, products and stock as one map that people and AI can both read, then see whether AI gives better answers with it.
updated: 2026-12-24
order: 1
status: Planned
lead: One map of the things in your company and how they connect, written so that people and AI can both read it.
summary: One product has three names in three systems, so AI can’t tell they are the same thing. We want to join them on one map and see whether AI can then explain why an order hasn’t shipped.
what:
  title: What it is
  text: Your company has customers, orders, products and warehouses. An ontology is a map of those things, how they connect and what you can do with each one. People can read it, and so can AI.
why:
  title: Why we want to try it
  text: One customer can have three names in three systems. AI can read every table and still not know that this order and that shipment belong together. Ask it “Why hasn’t this order shipped?” and it gets stuck.
  rows:
    - { name: Order system, value: Corner Cafe }
    - { name: Warehouse, value: Customer 018 }
    - { name: Finance sheet, value: Corner Cafe (new) }
  point: They are all the same customer
story:
  heading: See it on one map
  picture: A map of connected things. An order links to a customer and a product, the product to stock, the stock to a purchase order, and the purchase order to a supplier. Following the lines shows why the order has not shipped. It needs 50 mugs, only 20 are in stock, and the purchase order for more is 3 days late. Below the map are the answer, the evidence and a button to remind the supplier, which runs only after a person confirms
  note: This is an illustration. The names and numbers are made up.
  groups:
    - name: How it is today
      steps:
        - title: Three systems, three names
          text: It is the same mug, but nothing matches.
    - name: What we want to build
      steps:
        - title: Join them on one map
          text: Work out which ones are the same thing, then draw the links between them.
        - title: Follow the lines to the cause
          text: "“Why hasn’t this order shipped?” The order leads to the product, the product is short on stock, and the purchase order is late."
        - title: Get an answer and a next step
          text: It shows the evidence, then asks whether you want to remind the supplier. Nothing happens until you confirm.
questions:
  - With the same set of questions, how much better does AI do with the map than without it?
  - How many hours does it take to draw a small map?
  - When the business changes, how hard is the map to change?
method:
  - title: Build one small map
    text: One line of business, with made-up data.
  - title: Answer everything twice
    text: The same fixed questions, once with the map and once without it.
  - title: Compare them one by one
    text: We will publish the results on this page, good or bad.
progress:
  steps: [Pick an example, Build the map, Run both tests, Publish results]
  done: 0
  note: We are still planning. None of the four steps has started.
ask:
  title: Do your systems disagree with each other?
  text: Tell us how you check things today and which step is slow.
---

## When you don’t need this

If you have one system, or a few tables explain everything, you don’t need an ontology.

If your systems already disagree and you want that fixed now, don’t wait for this experiment. See [how to keep several systems in step](/scenarios/multi-system/) and [system integration](/services/integration/).
