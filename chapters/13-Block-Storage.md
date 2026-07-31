---
tags:
  - gcp-ace
  - storage
  - compute-engine
  - hyperdisk
  - persistent-disk
video-timestamp: "04:54:50 - 04:59:28"
related:
  - "[[12-BigQuery-Firebase-PubSub]]"
  - "[[14-Compute-Engine-VM-Config]]"
  - "[[cheatsheet-storage-comparison]]"
---

# Chapter 13 — Durable Block Storage: Hyperdisk & Persistent Disk

## Hyperdisk vs. Persistent Disk

- **Hyperdisk** is the newer generation: can resize (increase/decrease volume) without being locked to fixed provisioned capacity, and offers higher IOPS/throughput ceilings. Practical guidance from the course: **use Hyperdisk over Persistent Disk whenever it's available** for your machine series — there's little reason not to.
- **Billing gotcha**: block storage disks are charged **whether or not they're actively attached/in use** — clean up unused disks or they keep costing money.
- Disk type availability depends on the VM's **machine series** — the list of compatible disk types shown when creating an instance varies accordingly.
- Some disk types can be attached to **multiple VMs simultaneously** (exact limits vary by type — not fully specified in the course, just noted as a real capability).

## Hyperdisk types (general purpose → specialized)

| Type | Best for |
|---|---|
| Hyperdisk Balanced (+ HA variant) | General-purpose enterprise applications |
| Hyperdisk Extreme | High-end database workloads (e.g. SAP HANA) |
| Hyperdisk ML | ML workloads needing large-scale data access |
| Hyperdisk Throughput | Cost-sensitive/analytical workloads under ~600 Mbps throughput needs |

## Persistent Disk types (relative performance, low → high)

| Type | Relative performance (course's rough framing) | Best for |
|---|---|---|
| Standard (HDD-backed) | Baseline | Cost-sensitive, throughput-optimized, non-boot data drives |
| Balanced | ~18x standard | General-purpose enterprise apps; best price/GB |
| SSD | ~90x standard | Performance-sensitive, business-critical apps; best price/IOPS |
| Extreme | Highest | High-end database workloads (e.g. SAP HANA) |

(Note: the relative multipliers above are the instructor's own rough approximation to convey ordering — Google's own docs don't provide a clean single comparative number, since real performance depends on read/write mix.)

## Zonal vs. Regional Persistent Disk

- **Zonal persistent disk**: reliable block storage for apps in a **single zone**. Sequential reads/writes; can use SSD or Extreme PD for higher IOPS. Scales up to **64 TB per disk**, **257 TB per VM**. Built-in redundancy via incremental snapshots.
- **Regional persistent disk**: durable storage **synchronously replicated across two zones** within the same region — for high availability, multi-zone failover workloads. Backed by a 99.9% SLA.

## Exam-relevant takeaways

- Hyperdisk = newer, more flexible, generally preferred when available; Persistent Disk = older, still widely used, tiered standard/balanced/SSD/extreme.
- **You pay for provisioned disks regardless of usage** — a classic cost-optimization exam angle.
- Zonal PD = single-zone, cheaper; Regional PD = cross-zone HA, higher cost/SLA — pick based on whether the workload needs multi-zone failover.

See also: [[14-Compute-Engine-VM-Config]]
