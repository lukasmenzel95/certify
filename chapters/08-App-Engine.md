---
tags:
  - gcp-ace
  - compute
  - app-engine
  - paas
video-timestamp: "03:00:30 - 03:03:50"
related:
  - "[[07-GCP-Interfaces]]"
  - "[[09-Cloud-Run-and-Functions]]"
  - "[[cheatsheet-compute-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/ultimate-app-engine-cheat-sheet"
---

# Chapter 8 — App Engine

## What it is

Platform-as-a-Service (PaaS) for deploying/scaling web apps without managing underlying infrastructure. Conceptually: **"the Heroku of GCP."** Supports Node.js, Java, Ruby, C#, Go, Python, PHP natively, or bring-your-own-runtime via a custom Docker container.

Built-in capabilities bundled in: Cloud Monitoring/Logging (health/performance), Cloud Debugger + Error Reporting (bug diagnosis), application versioning (dev/test/staging/prod environments), traffic splitting (A/B testing, incremental rollouts), and an App Engine firewall + managed SSL/TLS by default.

## Standard vs. Flexible — the exam-critical comparison

This distinction is explicitly called out as something the exam tests with scenario questions ("which environment fits this use case").

| | **Standard** | **Flexible** |
|---|---|---|
| Model | Serverless compute, sandboxed | Fully managed containers |
| Startup time | Seconds | Minutes |
| Underlying infra | No visible container — you upload code | Docker containers running on Compute Engine VMs |
| Best for | Sudden traffic spikes, rapid autoscaling | Predictable/consistent traffic |
| Language support | Specific supported language **versions** only | Any language version, or fully custom runtime |
| Minimum instances | Can scale to **zero** | Must have **at least one instance running** |
| Pricing basis | Per-hour (instance hours) | vCPU + memory + disk |
| SSH access | **No** SSH debugging | **Yes**, SSH-able |
| Background processes | Not supported | Supported |

Both can be used **simultaneously within the same application** — it's not an either/or choice at the app level, just per-service/component. Best suited to apps built with a microservices architecture, so different services can pick whichever environment fits their traffic pattern.

**A couple of concrete numbers/integrations worth knowing:**

- **Flexible's request timeout caps at 60 minutes** — a much longer ceiling than Standard, which is part of why Flexible suits longer-running requests.
- App Engine integrates directly with **Memorystore for Redis** for a distributed in-memory cache — the go-to answer if a scenario wants App Engine responses sped up with caching.

## Exam-relevant takeaways

- Standard = "true serverless" characteristics (scale to zero, fast cold start, no SSH, sandboxed, hourly pricing).
- Flexible = "managed containers on VMs" characteristics (always ≥1 instance, SSH-able, custom runtimes, resource-based pricing).
- A scenario mentioning **spiky/unpredictable traffic + simple stack** → Standard. A scenario mentioning **custom runtime/background workers/consistent load** → Flexible.

See also: [[09-Cloud-Run-and-Functions]], [[cheatsheet-compute-comparison]]
