---
tags:
  - gcp-ace
  - compute-engine
  - autoscaling
  - instance-groups
video-timestamp: "05:41:00 - 05:52:00"
related:
  - "[[14-Compute-Engine-VM-Config]]"
  - "[[cheatsheet-compute-comparison]]"
---

# Chapter 15 — Instance Templates & Managed Instance Groups

## Instance Templates vs. Machine Images — the distinction

- **Machine image**: a **point-in-time snapshot** of an existing VM (its disk/config at that moment).
- **Instance template**: a **reusable configuration** for launching new instances going forward — not a snapshot of one specific machine. Once created, its name **cannot be changed retroactively**.

A template captures the same settings as manually creating a VM (machine type, region/zone or multi-region, disk/image, service account, network tags for firewall rules, and a startup script under "Automation") — just packaged for reuse across many future instances.

## Managed Instance Groups (MIGs)

Ensure a target number of instances are running, and can auto-repair unhealthy instances if a **health check** is attached.

Three types:
- **Stateless**: no persistent per-instance data — the default choice for web/app tiers.
- **Stateful**: for workloads (e.g. databases) where each instance holds meaningful local data that must be preserved/managed differently.
- **Unmanaged**: a loose collection of instances without the automated management features.

### Zone configuration

- **Single zone**: all instances land in one zone.
- **Multi-zone**: GCP tries to keep **at least one instance running per zone** included in the group — so a "1 to 3 instances, multi-zone" group could end up with more running instances than you expect, since it front-loads coverage across zones. Worth remembering when sizing minimums.

### Autoscaling behavior

- Scale based on CPU utilization (default), or other signals like queue depth; a **predictive autoscaling** option exists to scale ahead of anticipated load.
- **Initialization period** (e.g. 60 seconds) — grace period before a newly launched instance is considered "ready to serve" and counted toward health/capacity decisions.
- Practical gotcha observed hands-on: on very small (shared-core, e.g. E2 micro) instances, even a lightweight operation like installing a load-testing tool can push CPU utilization high enough to **trigger autoscaling** before you've run any actual stress test — worth accounting for when sizing test instances vs. production ones.
- Editing a running instance template in place isn't possible — to change configuration, you create a **new** instance template (versioning by replacement, not in-place edit).

## Health checks & auto-healing (hands-on notes)

- A MIG's health check is separate from an instance's own readiness — you attach a health check resource (protocol, port, check interval, timeout, healthy/unhealthy thresholds, initial delay) and choose the **on-failure action**: replace the instance (default) or explicitly "repair the instance."
- Google's own UI suggests fast defaults (e.g. 5s interval/5s timeout) can be too aggressive — bumping interval to ≥10s and unhealthy threshold to ≥3 avoids replacing instances too eagerly.
- **Initial delay** matters for apps with slow boot/install steps (e.g. waiting for Apache to finish installing before the first check counts).
- Firewall rules must allow the health check to actually reach the instance — if the relevant port isn't open, checks fail for network reasons, not app-health reasons.
- Hands-on gotcha: after stopping the web server on the instance to force an unhealthy state, the instance group **does** replace it — but propagation/detection can take several minutes in practice. Budget real margin for this in production expectations, not seconds.
- Setting min = max replicas (e.g. both = 1) intentionally disables the autoscaler's ability to add/remove instances — useful when you only ever want exactly one instance but still want auto-healing.

## Zonal vs. regional MIGs — the terminology the exam uses

The console's "single zone" and "multiple zones" options correspond to the terms used in questions and in `gcloud`:

- **Zonal MIG** — all instances in one zone. A zone failure takes the whole group down.
- **Regional MIG** (a *regional managed instance group*) — instances spread across (by default, three) zones in a region, surviving the loss of any one zone. This is the standard answer for "must keep serving if any single zone fails," and it still provides autohealing and autoscaling. Target size is distributed across zones, which is why a regional group's actual instance count can exceed a naively stated minimum.

Both are created from an instance template; regional is chosen at creation and can't be changed afterwards.

## Rolling updates: `maxSurge` and `maxUnavailable`

Because instance templates are immutable, updating a MIG means pointing it at a **new template** and running a rolling update:

```
gcloud compute instance-groups managed rolling-action start-update GROUP \
  --version=template=NEW_TEMPLATE --max-surge=1 --max-unavailable=0
```

- **`maxSurge`** — how many instances the group may temporarily add *above* target size during the rollout.
- **`maxUnavailable`** — how many existing instances may be taken out of service *before* their replacements are serving.

**`maxUnavailable=0` with `maxSurge≥1` is the only combination that guarantees capacity never drops** — the group creates and health-checks a replacement first, then removes the old instance. The reverse (`maxSurge=0`, `maxUnavailable≥1`) shrinks capacity mid-rollout and is the standard wrong answer whenever the requirement says "must maintain full serving capacity" or "the VM count must never decrease." In a regional MIG the settings apply per zone.

Update mode can also be **proactive** (replace instances now) or **opportunistic** (apply the new template only when an instance is recreated anyway), and a **canary** rollout is expressed by giving the group two versions with a `target-size` on the new one.

## Autoscaling signals beyond CPU

A MIG autoscaler can scale on:

- **Average CPU utilization** (the default, and the answer to a plain "scale when average CPU passes 70%").
- **HTTP load-balancing serving capacity** — utilization or **requests per second (RPS)** against the backend service. This is the right signal when the workload's load correlates with request rate rather than CPU.
- **Cloud Monitoring metrics**, including custom metrics (queue depth, in-flight jobs).
- **Schedules** — pre-scale for known busy periods.
- **Predictive autoscaling** — forecasts from historical CPU patterns and provisions ahead of demand.

Two configuration facts that decide several questions: the autoscaler attaches to the **group**, never to a template (so the order is always *template → group → autoscaler*), and **unmanaged instance groups cannot autoscale or autoheal at all**. Setting `min = max = 1` gives exactly one instance with autohealing still active — the answer to "always available but only ever one VM."

## Exam-relevant takeaways

- Instance template = reusable launch config (not a snapshot); Machine image = point-in-time snapshot.
- Know the three MIG types (stateless/stateful/unmanaged) and match to workload type (stateful → databases/anything needing persistent local data).
- Multi-zone MIGs bias toward having presence in every zone, which can mean more running instances than the stated minimum.
- Auto-repair requires a health check to be attached — it's not automatic just by being a MIG.

- **Regional MIG** (multi-zone) is the answer for surviving a zone failure; a zonal MIG dies with its zone, and manually launched VMs lose because they don't autoheal or autoscale.
- **`maxUnavailable=0` with `maxSurge≥1`** is the only rolling-update setting that guarantees capacity never drops — the reverse is the standard wrong answer.
- Instance templates are immutable: updating a MIG means creating a new template and running `rolling-action start-update`.
- Autoscaling signals include CPU, **HTTP load-balancing utilization / requests per second**, Cloud Monitoring (incl. custom) metrics, schedules, and predictive mode. Order is always template → group → autoscaler, and unmanaged groups can't autoscale at all.

See also: [[14-Compute-Engine-VM-Config]]
