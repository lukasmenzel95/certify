---
tags:
  - gcp-ace
  - billing
  - governance
video-timestamp: "02:45:00 - 02:57:30"
related:
  - "[[02-Resource-Hierarchy]]"
  - "[[cheatsheet-billing]]"
---

# Chapter 6 — Cloud Billing

## Billing account vs. payment profile — the key distinction

Two related but distinct concepts, and a classic exam distractor pair:

| | Cloud Billing Account | Payment Profile |
|---|---|---|
| Scope | Google Cloud-specific | All Google services (Ads, Play, Cloud, phone service, etc.) |
| Managed at | Google Cloud Console | payments.google.com |
| Tracks | Costs/charges/credits for linked projects | Payment instruments (cards, bank accounts), invoices, tax/identity info |
| Relationship | One payment profile → can have **multiple** billing accounts | One profile can fund several billing accounts |
| Currency | Single currency per billing account | N/A |
| Output | One invoice per billing account | Document/invoice center across all Google services |

Projects link to a **billing account**; the billing account links to a **payment profile**, which actually holds the payment method.

- A billing account can be linked to **multiple projects**; all their usage rolls into one invoice, one currency.
- Billing accounts can have **sub-accounts for resellers** — lets a reseller bill their own customers through a parent account.

## Billing account types

- **Self-serve (online)**: pay by credit/debit card or direct debit (availability depends on country). Charged automatically. Sign up online. Generates statements/receipts/tax invoices in-console.
- **Invoiced (offline)**: pay by check or wire transfer. Requires eligibility approval. Invoices sent by mail or electronically; also visible in-console.

## Payment profile types

- **Individual**: personal use only — you cannot add other users or delegate management.
- **Business**: for an organization/partnership/institution — supports adding multiple users who can all view payment info and help manage the profile.

## Charging cycles (self-serve only)

- **Monthly billing**: charged on a regular monthly cycle.
- **Threshold billing**: charged once accrued spend crosses a set threshold.
- Assigned automatically at account creation — **you cannot choose or change it** for self-serve accounts. Invoiced accounts instead follow payment terms set in your agreement with Google (typically one invoice/month).

## Billing IAM roles

IAM policies for billing can be set at org, billing-account, or project level:

| Role | Grants |
|---|---|
| Billing Account Creator | Create new self-serve billing accounts |
| Billing Account Administrator | Manage (not create) billing accounts |
| Billing Account User | Link projects to billing accounts |
| Billing Account Viewer | View cost info/transactions |
| Project Billing Manager | Link/unlink a project to/from a billing account |
| Billing Account Cost Manager | View and export cost information |

## Billing health checks & budget alerts

- **Billing health checks**: proactive recommendations surfaced in the Billing Overview to avoid common billing pitfalls.
- **Budget alerts**: scoped to specific projects/resources; set a target amount and **multiple threshold percentages** (e.g., 50%, 90%, 100%) that trigger warnings as spend approaches the cap — all configurable in a single alert setup, unlike some other providers where multiple thresholds require separate alert configs.

## Cost visibility: billing export, Pricing Calculator, and reports

Three distinct tools, each with its own exam scenario:

- **Cloud Billing export to BigQuery** — the answer whenever a scenario mentions **SQL analysis, custom reports, historical cost trends, or grouping cost by project/service/label**. Enabling export writes detailed, **per-SKU** usage and cost data into a BigQuery dataset on roughly a **48-hour** cadence, with no ETL pipeline to build. Standard SQL then answers questions like daily/monthly cost by service across multiple projects. Pair it with **Looker Studio** (formerly Data Studio) for shareable dashboards with scheduled auto-refresh — that combination is the canonical answer to "produce a recurring, shareable cost summary grouped by project."
- **Labels for attribution** — labels applied to resources (owner, purpose, team, environment) flow into the billing export, which is what makes cost breakdown by owner/purpose possible at all. The full pattern the exam wants: *attach labels → export billing to BigQuery → analyze/visualize with Looker Studio.*
- **Google Cloud Pricing Calculator** — the answer for a **forward-looking estimate of workloads that don't exist yet** ("give leadership a 90-day or six-month cost projection before we deploy anything"). You enter expected usage per service and save the estimate. It is not derived from real usage, which is exactly why it works before deployment — and why it's the wrong answer for analysing costs already incurred.
- **Cost Table / Reports pages** in the console cover quick interactive breakdowns without leaving the console; **committed-use and sustained-use discount** analysis also surfaces here (see [[14-Compute-Engine-VM-Config]] for the discount mechanics themselves).

## Budgets and alerts, precisely

- A budget is scoped to a billing account, and can be filtered down to specific **projects, services, or labels**.
- The target amount can be a fixed figure or "last month's spend."
- **Multiple threshold rules** (e.g. 50%, 90%, 100%, and 120% of forecast) live in a single budget, each with its own trigger — *actual* spend or *forecasted* spend.
- **A budget alert never stops anything.** It emails billing admins and, optionally, publishes to a **Pub/Sub topic**. Automating a response (disabling billing on the project, scaling workloads down) means subscribing a Cloud Function to that topic. This is the mechanism behind "automatically pause non-critical workloads at 90% of budget."
- Notification can also be routed to arbitrary recipients via Cloud Monitoring notification channels.

## Organizing billing across many projects and regions

- One billing account can fund many projects, giving **consolidated invoicing**, while **labels and folder structure** preserve per-team or per-country cost breakdowns in the BigQuery export. The typical answer to "consolidated billing but separate cost tracking per country" is therefore *a single billing account, folders per region, country-specific projects underneath* — not multiple billing accounts.
- Consolidating employees' ad-hoc personal-card projects means creating a new billing account with a proper payment method and relinking those projects to it (`roles/billing.projectManager` on the project plus `roles/billing.user` on the billing account are the permissions involved).

## Exam-relevant takeaways

- **Billing Account = Google Cloud costs; Payment Profile = payment method/identity across all Google services.**
- A billing account funds **N projects**; a payment profile can fund **N billing accounts**.
- Self-serve charging cycle is auto-assigned and immutable; invoiced billing follows a negotiated agreement.
- Know the six billing IAM roles above and what each does — likely to appear as a "which role lets X do Y" style question.

- **Billing export to BigQuery** (per-SKU, ~48-hour cadence, no ETL) + **labels** + **Looker Studio** is the canonical answer for historical cost analysis, SQL queries across projects, and recurring shareable reports.
- The **Pricing Calculator** is for forward-looking estimates of workloads that don't exist yet; billing export is for costs already incurred. Don't swap them.
- Budget alerts never stop spending — automating a response means publishing the budget notification to Pub/Sub and acting on it with a Cloud Function.
- Consolidated invoicing plus per-team/per-country cost tracking = one billing account with folders and labels, not multiple billing accounts.

See also: [[02-Resource-Hierarchy]], [[cheatsheet-billing]]
