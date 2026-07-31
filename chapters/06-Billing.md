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

## Exam-relevant takeaways

- **Billing Account = Google Cloud costs; Payment Profile = payment method/identity across all Google services.**
- A billing account funds **N projects**; a payment profile can fund **N billing accounts**.
- Self-serve charging cycle is auto-assigned and immutable; invoiced billing follows a negotiated agreement.
- Know the six billing IAM roles above and what each does — likely to appear as a "which role lets X do Y" style question.

See also: [[02-Resource-Hierarchy]], [[cheatsheet-billing]]
