---
title: "Ontology: helping AI see how your business fits together"
description: An ontology joins your customers, orders, products and stock on one map that people and AI can both read. See how it explains why an order hasn’t shipped, and how to use it in your company.
updated: 2026-12-25
order: 1
lead: One map of the things in your company and how they connect, written so that people and AI can both read it.
summary: One product has three names in three systems, so AI can’t tell they are the same thing. Join them on one map, and AI can explain why an order hasn’t shipped.
points:
  - Match the different names each system uses for the same thing
  - Follow the links from an order to the reason it is late
  - Show the evidence, and act only after a person confirms
what:
  title: What it is
  text: Your company has customers, orders, products and warehouses. An ontology is a map of those things, how they connect and what you can do with each one. People can read it, and so can AI.
why:
  title: Why AI needs it
  text: One customer can have three names in three systems. AI can read every table and still not know that this order and that shipment belong together. Ask it “Why hasn’t this order shipped?” and it gets stuck.
  rows:
    - { name: Order system, value: Corner Cafe }
    - { name: Warehouse, value: Customer 018 }
    - { name: Finance sheet, value: Corner Cafe (new) }
  point: They are all the same customer
story:
  heading: See it on one map
  picture: A map of connected things. An order links to a customer and a product, the product to stock, the stock to a purchase order, and the purchase order to a supplier. Following the lines shows why the order has not shipped. It needs 50 mugs, only 20 are in stock, and the purchase order for more is 3 days late. Below the map are the answer, the evidence and a button to remind the supplier, which runs only after a person confirms
  note: Product demo with sample data.
  groups:
    - name: How it is today
      steps:
        - title: Three systems, three names
          text: It is the same mug, but nothing matches.
    - name: With one map
      steps:
        - title: Join them on one map
          text: Work out which ones are the same thing, then draw the links between them.
        - title: Follow the lines to the cause
          text: "“Why hasn’t this order shipped?” The order leads to the product, the product is short on stock, and the purchase order is late."
        - title: Get an answer and a next step
          text: It shows the evidence, then asks whether you want to remind the supplier. Nothing happens until you confirm.
# Keep these in line with the cooperation page. No dates or prices
steps:
  - title: Pick one thing only your veterans can explain
    we: Listen to how it is done today and where the time goes, then tell you whether it is worth doing.
    you: One person who knows the work and can make decisions.
  - title: Connect the systems and sort out the names
    we: Connect the data, match the different names for the same thing and draw the links. We list whatever is unclear and ask you.
    you: The names of your systems, whether they can share data, and real examples with personal details removed.
  - title: Add AI and check it on your own questions
    we: Agree what to test and what counts as working, then go through the questions one by one. You also see what didn’t work.
    you: Questions people really ask, with the right answers written by someone who knows the work.
  - title: Go live, and add to it as you use it
    we: Put it inside the systems people already use, and explain how to add to the map and how to test again if the model changes. Support terms are written into the contract before work starts.
    you: One person who confirms new entries and writes down any wrong answers.
# Every answer needs support in the FAQ, the cooperation page or the service pages
asks:
  - question: Do we have to replace the systems we have?
    answer: No. They keep running, and we connect to their data. If one has no interface, we first see whether it can export a file on a schedule. If one is about to be replaced, replace it first, then connect.
    link: { text: See the ways to connect systems, path: /services/integration/ }
  - question: Can we change the AI model later?
    answer: Yes. The names and links live in the map, not in the model. Keep the test questions, run them on the new model and compare the results with the old ones.
    link: { text: See how we build with AI, path: /services/ai/ }
  - question: Where is our data kept?
    answer: Before work starts, we write down where your data is stored, who can see it, whether it goes to an outside AI model and what happens to it when the project ends. That goes into the contract.
    link: { text: Read about data and security, path: "/faq/#data-security" }
  - question: What if it gets something wrong?
    answer: It will, sometimes. So answers show their sources, and a person confirms anything important. When one is wrong, find out what the map is missing, add it and test again.
    link: { text: Read about AI mistakes, path: "/faq/#ai-mistakes" }
ask:
  title: Do your systems disagree with each other?
  text: Tell us how you check things today and which step is slow.
  button: Tell us about it
---

## When you don’t need this

If you have one system, or a few tables explain everything, you don’t need an ontology.

If you only want your systems to agree with each other, see [how to keep several systems in step](/scenarios/multi-system/) and [system integration](/services/integration/).
