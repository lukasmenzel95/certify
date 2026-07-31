---
tags:
  - gcp-ace
  - governance
  - apis
  - quotas
video-timestamp: "01:36:00 - 01:53:00"
related:
  - "[[02-Resource-Hierarchy]]"
  - "[[03-IAM-Fundamentals]]"
---

# Chapter 4 — Enabling APIs & Quota Limits

## APIs per project

- Every GCP service is gated behind an **API** that must be explicitly enabled **per project** (APIs & Services → Library). This is unlike some other clouds where enabling a feature applies account-wide.
- Disabling an API can cascade: dependent APIs/resources tied to it may stop working or even be deleted shortly after.
- Instructor's real-world test: disabling the Cloud Storage API did **not** immediately block creating/using a bucket in the console — behavior was inconsistent with documentation and with what an LLM (Gemini) predicted. Practical lesson: don't trust docs or LLM answers blindly here — verify actual behavior yourself, since propagation/enforcement timing for API state changes is not always instant or consistent.
- Re-enabling a disabled API sometimes fails on the first attempt if it was very recently disabled ("deactivation must complete before activation can occur") — retry after a short wait.

## Quotas

- Quotas are guardrails limiting how many of a given resource you can provision — protects against runaway costs, resource exhaustion for other tenants, or abuse if an account is compromised.
- Default quotas exist per project (and can be **region-specific**, e.g. VM instance count per region/network).
- View current usage: IAM & Admin → Quotas (filterable, e.g. by "VM instances").
- You can request a **quota increase** via a service quota increase request if defaults are too low for your workload.

## Exam-relevant takeaways

- Know that enabling/disabling services happens at the **API level, per project**.
- Know that **quotas** are the mechanism that caps resource counts (a distractor pairing vs. IAM/org policy — quotas are about *how many*, not *who* or *what type*).

See also: [[02-Resource-Hierarchy]], [[03-IAM-Fundamentals]]
