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

## Scaling types — automatic, basic, manual

App Engine Standard supports three scaling modes, configured in `app.yaml`, and the exam asks about the tuning parameters by name:

| Mode | Behaviour | Key settings |
|---|---|---|
| **Automatic** | Creates and removes instances based on request rate, latency, and other signals; can scale to zero | `min_instances`, `max_instances`, **`min_idle_instances`** (warm spare instances always kept ready), `max_idle_instances`, `target_cpu_utilization`, `target_throughput_utilization`, `max_concurrent_requests` |
| **Basic** | Creates an instance when a request arrives, shuts it down when idle; cheapest for intermittent traffic, higher latency | `idle_timeout`, `max_instances` |
| **Manual** | A fixed number of instances runs continuously, regardless of load | `instances` |

**`min_idle_instances`** is the setting that keeps N spare instances on standby so a traffic surge doesn't hit a cold start — the answer to "scale on request rate but always keep 3 unoccupied instances ready." (App Engine Flexible uses `automatic_scaling` with `min_num_instances`/`max_num_instances` and cannot go below one instance.)

## Versions, traffic splitting and deployment

- **One App Engine application per project**, and its **region is chosen once and can never be changed**. Wanting the same app in a different region — or a clean production environment — therefore means **a new project**: `gcloud projects create prod-main-001`, then `gcloud app deploy` into it. This is the standard "promote dev to prod" answer; it is not a console setting on the existing app.
- Each deploy creates a **version**. `gcloud app deploy` promotes the new version to 100% of traffic by default; **`--no-promote`** deploys it without shifting any traffic (useful for validating first).
- **Traffic splitting** across versions of the same service is how canary releases work: `gcloud app services set-traffic SERVICE --splits=v1=0.97,v2=0.03`. Split can be by **IP address**, **cookie**, or **random** — cookie-based gives a consistent experience per user, IP-based is approximate but requires no cookie support.
- `gcloud app versions migrate VERSION` moves all traffic to a named version — the one-step rollback.
- Old versions keep running (and billing) until stopped or deleted; `gcloud app versions list`/`delete` manage them.
- App Engine **Standard is not inside your VPC** by default: reaching a VPC or on-premises resource requires a **Serverless VPC Access connector** (see [[27-Advanced-Networking-and-Connectivity]]). **App Engine Flexible runs inside your VPC**, so it can reach an on-premises database over Cloud VPN or Interconnect with no connector and minimal code change — that difference decides several hybrid-connectivity questions.
- Connecting to Cloud SQL from App Engine uses the **Cloud SQL Auth Proxy** path (built in for Standard via the instance connection name; see [[28-Compute-Hardening-and-Specialized-Instances]]).

## Exam-relevant takeaways

- Standard = "true serverless" characteristics (scale to zero, fast cold start, no SSH, sandboxed, hourly pricing).
- Flexible = "managed containers on VMs" characteristics (always ≥1 instance, SSH-able, custom runtimes, resource-based pricing).
- A scenario mentioning **spiky/unpredictable traffic + simple stack** → Standard. A scenario mentioning **custom runtime/background workers/consistent load** → Flexible.

- `min_idle_instances` under automatic scaling keeps warm spare instances ready — the answer to "scale on request rate but always keep N unoccupied instances."
- One App Engine app per project and the region is permanent, so promoting dev to prod means `gcloud projects create` then `gcloud app deploy` into the new project.
- `gcloud app deploy` promotes to 100% by default; `--no-promote` plus `gcloud app services set-traffic --splits=` is the canary path, and `gcloud app versions migrate` is the one-step rollback.
- Standard is outside your VPC (needs a Serverless VPC Access connector for private/on-prem resources); **Flexible runs inside your VPC**, which is why it pairs directly with Cloud VPN for an on-premises database.

See also: [[09-Cloud-Run-and-Functions]], [[cheatsheet-compute-comparison]]
