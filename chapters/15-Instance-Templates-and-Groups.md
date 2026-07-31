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

## Exam-relevant takeaways

- Instance template = reusable launch config (not a snapshot); Machine image = point-in-time snapshot.
- Know the three MIG types (stateless/stateful/unmanaged) and match to workload type (stateful → databases/anything needing persistent local data).
- Multi-zone MIGs bias toward having presence in every zone, which can mean more running instances than the stated minimum.
- Auto-repair requires a health check to be attached — it's not automatic just by being a MIG.

See also: [[14-Compute-Engine-VM-Config]]
