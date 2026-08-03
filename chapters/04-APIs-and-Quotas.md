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

## Quota types, and quota vs. budget

Two categories of quota, and the exam does distinguish them:

- **Rate quotas** (a.k.a. API quotas) — requests per minute/day against a specific API. Exceeding one returns `RESOURCE_EXHAUSTED` / HTTP 429; the fix is a quota increase request plus client-side retry with backoff.
- **Allocation quotas** — how many of a resource can exist at once (VM instances per region, CPUs per region, **in-use IP addresses** per region, persistent-disk TB, subnets per VPC). Exceeding one fails the create call with an error naming the quota, e.g. `Quota IN_USE_ADDRESSES exceeded`.

When a managed instance group fails to scale with an `IN_USE_ADDRESSES` error, the fastest fix that leaves the architecture untouched is to **request a quota increase for external IP addresses in that region**. Switching to ephemeral external IPs doesn't help — ephemeral addresses count against the same quota. Removing external IPs and adding Cloud NAT does fix it, but changes the design.

**Quota vs. budget alert** is a recurring distractor pairing:

| | Quota | Budget alert |
|---|---|---|
| What it does | **Hard-stops** resource creation / API calls | **Notifies** when spend crosses a threshold |
| Stops spending? | Yes, by preventing provisioning | **No** — it is purely a notification |
| Use for | Containing runaway provisioning from a bug or compromise | Financial visibility and forecasting |

So "prevent excessive consumption due to an error or malicious attack" → **quotas**. "Warn finance at 50/90/100% without stopping anything" → **budget alert thresholds**. To actually *act* on a budget, route the budget's Pub/Sub notification to a Cloud Function that disables billing or shuts workloads down.

Also worth knowing: enabling an API is per-project and can be done in the console API Library or with `gcloud services enable SERVICE.googleapis.com`. If an application fails because an API is disabled, enabling that API in the project is the fix — service account permissions are a separate concern and won't help.

## Exam-relevant takeaways

- Know that enabling/disabling services happens at the **API level, per project**.
- Know that **quotas** are the mechanism that caps resource counts (a distractor pairing vs. IAM/org policy — quotas are about *how many*, not *who* or *what type*).

- **Quotas stop provisioning; budget alerts only notify.** "Prevent runaway resource creation from a bug or attack" → quotas. "Warn finance at 50/90/100%" → budget thresholds.
- Allocation quotas are regional and named in the error text — `IN_USE_ADDRESSES exceeded` when a MIG can't scale is fixed fastest by requesting an external-IP quota increase in that region (ephemeral IPs count against the same quota).
- An application failing because an API is disabled is fixed by enabling that API in the project, not by changing IAM.

See also: [[02-Resource-Hierarchy]], [[03-IAM-Fundamentals]]
