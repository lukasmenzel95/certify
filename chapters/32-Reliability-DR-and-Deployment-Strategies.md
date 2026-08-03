---
tags:
  - gcp-ace
  - reliability
  - disaster-recovery
  - deployment
  - architecture
video-timestamp: "external-reference"
related:
  - "[[15-Instance-Templates-and-Groups]]"
  - "[[16-Load-Balancing]]"
  - "[[09-Cloud-Run-and-Functions]]"
  - "[[08-App-Engine]]"
sources:
  - "https://cloud.google.com/architecture/dr-scenarios-planning-guide"
  - "https://cloud.google.com/architecture/framework/reliability"
---

# Chapter 32 — Reliability, Disaster Recovery & Deployment Strategies

A cross-cutting chapter: the exam repeatedly asks "how do I survive a zone/region failure" and "how do I ship a new version safely," and the right answer depends on matching a *failure domain* or a *rollout mechanism* to the scenario. The individual products are covered elsewhere; this chapter is about choosing between them.

## Failure domains — the ladder that decides most HA questions

| Scope | Survives | Typical construction |
|---|---|---|
| **Zonal** | Nothing above a single host failure | Single VM, zonal MIG, zonal PD, single-cluster Bigtable, zonal GKE cluster |
| **Regional** (multi-zone) | Loss of one **zone** | Regional MIG across zones, regional PD, Cloud SQL HA (standby in a second zone), regional GKE cluster, regional LB |
| **Multi-region / global** | Loss of an entire **region** | Backends in ≥2 regions behind a **global** external LB, Spanner multi-region, multi-region Cloud Storage bucket, cross-region read replicas |

The reasoning the exam wants is mechanical: read the requirement, identify the largest failure domain it must survive, then pick the construction one level above it.

- "Must keep serving if **any one zone** in us-east1 fails" → **regional (multi-zone) managed instance group**. A zonal MIG fails; manually launched VMs across zones technically survive but aren't self-healing or autoscaling, so they lose to the MIG answer.
- "Must keep serving if an **entire region** becomes unavailable" / "99.99% availability" / "RTO under 10 minutes for a regional outage" → **stateless backends in ≥2 regions behind a global external Application Load Balancer with health checks**. A regional LB fronting multi-zone backends is the standard wrong answer here — it dies with its region.
- DNS-based failover with low TTLs is *always* a distractor for automatic regional failover: resolvers and clients cache beyond the TTL, and DNS has no health checking to pull a dead endpoint out.

## RTO and RPO

- **RTO (Recovery Time Objective)** = how long you can be down. Drives the *compute* side: do you need warm standby capacity, or is rebuilding from images acceptable?
- **RPO (Recovery Point Objective)** = how much data you can afford to lose. Drives the *data* side: snapshot frequency, replication mode, log shipping.

Rough mapping of DR patterns to what they can achieve:

| Pattern | Typical RTO | Typical RPO | Shape |
|---|---|---|---|
| Backup & restore | Hours–days | Hours | Snapshots/exports to Cloud Storage; rebuild on demand |
| Cold standby | Hours | Minutes–hours | Infrastructure defined as code, data replicated, nothing running |
| Warm standby (active-passive) | Minutes | Minutes or better | Scaled-down environment running in the second region, continuous replication; scale up and cut over |
| Hot / active-active | Seconds–minutes | Near zero | Full capacity live in both regions behind a global LB |

An RTO of "2–4 hours with an RPO of 1 hour" is satisfied by **multi-region active-passive with continuous replication**; an RTO "under 10 minutes" for a full regional outage requires **standby compute already running in the second region** behind health-checked global load balancing.

## Deployment strategies

Four rollout shapes, and the GCP mechanism for each:

- **Recreate** — stop the old version, start the new one. Downtime; only acceptable for non-critical or batch workloads.
- **Rolling update** — replace instances gradually while the service stays up. The MIG mechanism (below).
- **Blue/green** — stand up a complete second environment, cut traffic over at once, keep the old one for instant rollback. On GCP this is usually two backend services (or two MIGs, or two GKE node pools) behind **one load balancer with a reserved static IP**, so the public address never changes and no DNS edit is needed.
- **Canary** — send a small percentage of real traffic to the new version, watch, then ramp. The percentage-based mechanism per product is in the table below.

| Product | Canary / traffic-splitting mechanism |
|---|---|
| **App Engine** | Deploy a new version to the same service, then split traffic by percentage (`--splits=v1=0.97,v2=0.03`). Splitting can be by IP, cookie, or random |
| **Cloud Run** | Every deploy creates an immutable **revision**; assign percentages across revisions, or use a **revision tag** to get a dedicated test URL before the revision takes any main traffic (see [[09-Cloud-Run-and-Functions]]) |
| **Managed instance group** | `rolling-action start-update` with surge/unavailable settings, or a second MIG as a new backend behind the LB |
| **GKE** | Deployment rolling update (`maxSurge`/`maxUnavailable` in the Deployment spec), or a second Deployment/Service weighted by an Ingress or service mesh |

## Rolling updates in a managed instance group — `maxSurge` and `maxUnavailable`

This is a heavily tested pair. The two knobs control the trade-off between rollout speed and serving capacity:

- **`maxSurge`** — how many **extra** instances the group may temporarily create above its target size during the update.
- **`maxUnavailable`** — how many existing instances may be **taken out of service at once** before their replacements are ready.

The rule to memorize: **to guarantee capacity never drops during a rollout, set `maxUnavailable=0` and `maxSurge≥1`.** The group then always creates a healthy replacement *before* removing the instance it replaces. The inverse (`maxSurge=0`, `maxUnavailable≥1`) removes instances first and therefore reduces capacity mid-rollout — the standard wrong answer when the requirement says "must maintain full serving capacity at all times" or "the number of VMs must not go down at any point." In a **regional** MIG these settings apply per zone, so capacity stays at or above baseline overall.

Two related MIG facts that show up alongside this:

- Updates are versioned by **replacing the instance template**, not editing it — templates are immutable once created.
- Rolling updates can be **proactive** (the group actively replaces instances now) or **opportunistic** (instances pick up the new template only when they're recreated for another reason).

## Availability patterns per service — quick reference

- **Compute Engine**: *Automatic restart* (availability policy) brings a VM back after a crash or host error; *on host maintenance* chooses migrate (default, live migration, no reboot) vs. terminate. Neither is a substitute for the other, and neither applies to Spot VMs, which can be reclaimed and are not automatically restarted.
- **Managed instance group**: autohealing (health check + replace) handles instance-level failure; regional placement handles zone failure; setting min=max=1 gives "exactly one instance, but self-healing."
- **Cloud SQL**: enable **High Availability** for an automatic standby in a second zone within the region (99.95% SLA). **Cross-region read replicas** are the separate mechanism for surviving a full region loss. Cloud SQL has **no CPU-based autoscaling** — storage autoscales, compute does not.
- **Spanner**: regional or multi-region instance configurations; **scheduled backups with native restore** are the built-in backup mechanism (retention up to a year), separate from PITR.
- **Bigtable**: SLA is a function of replication topology — 99.9% single cluster, 99.99% two clusters with multi-cluster routing, 99.999% across 3+ regions.
- **Cloud Storage**: region / dual-region / multi-region placement; **object versioning** plus **soft delete** protect against accidental overwrite/deletion, which is a different problem from regional failure.
- **Persistent Disk**: regional PD replicates synchronously across two zones; snapshots are **global resources**, which is what makes "snapshot the boot disk, create a disk from it in another zone, launch a VM" the fewest-steps way to clone a VM into a different zone.
- **GKE**: regional cluster (control plane + nodes across zones) vs. zonal; node auto-repair and auto-upgrade for node-level health.

## Exam-relevant takeaways

- Match the construction to the failure domain: zone failure → regional/multi-zone; region failure → multi-region behind a **global** load balancer. A regional load balancer never survives a regional outage.
- DNS failover with low TTLs is never the right answer for automatic failover — caching plus no health checks.
- `maxUnavailable=0` with `maxSurge≥1` is the only rolling-update configuration that guarantees capacity never drops.
- Blue/green on GCP means a stable load balancer with a reserved static IP in front, so the cutover never touches DNS; rollback is re-pointing traffic, not redeploying.
- Cloud Run rollback = re-split traffic to the previous revision (revisions are retained); App Engine rollback = `gcloud app versions migrate` back to the prior version. Neither requires a new build.
- RTO drives compute standby; RPO drives replication/snapshot frequency. "RTO under 10 minutes across a region" implies standby capacity already running.
- Automatic restart (crash recovery) and on-host-maintenance policy (planned maintenance) are two different VM settings; deletion protection is a third and prevents accidental deletion only.
- Persistent disk snapshots are global — the standard mechanism for moving a VM's disk between zones or regions.

See also: [[15-Instance-Templates-and-Groups]], [[16-Load-Balancing]], [[09-Cloud-Run-and-Functions]], [[08-App-Engine]]
