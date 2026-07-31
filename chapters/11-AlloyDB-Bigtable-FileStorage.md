---
tags:
  - gcp-ace
  - databases
  - alloydb
  - bigtable
  - storage
video-timestamp: "04:25:00 - 04:41:20"
related:
  - "[[10-Managed-Databases]]"
  - "[[cheatsheet-database-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/how-big-cloud-bigtable"
---

# Chapter 11 — AlloyDB, Bigtable & Managed File Storage

## AlloyDB

Fully managed, **PostgreSQL-compatible** database built for high performance/scalability — positioned as the enterprise-grade option, comparable to AWS Aurora for Postgres. Unlike Spanner's imperfect Postgres compatibility, AlloyDB is described as genuinely, natively Postgres-compatible.

- A deployment = a **cluster** in one region, made of **nodes** (VMs running Postgres), grouped into **instances** with private static IPs.
- Two instance types:
  - **Primary instance**: either **High Availability** (active + standby node, automatic failover) or **Basic** (single node, non-production, no standby).
  - **Read pool instance**: optional read-only instance, up to **20 nodes** per cluster, with automatic load balancing.
- Shared storage layer underneath provides consistent, durable data across the whole cluster.
- Claimed performance: ~4x faster transactions and ~100x faster analytics than stock Postgres, plus AI/ML integration (vector search, natural-language-to-SQL).
- Pricing: charged per vCPU/memory/storage/networking; free intra-region data transfer. Not cheap (course example: sandbox trial cluster ~$14/day).
- Import workflow: upload a `.sql` file to a Cloud Storage bucket, then use AlloyDB's import feature pointing at that bucket path — tables must already exist before importing row data (import handles data, not schema creation, in this workflow).

## Bigtable

Fully managed, scalable **NoSQL** database for **real-time analytics on massive datasets** (petabyte scale).

- Wide-column, sparse-data structure; horizontal scaling via partitioning across nodes.
- Low latency, high throughput; integrates with the Hadoop ecosystem and other GCP services.
- Use cases: time-series data, marketing data, financial data, IoT data, graph data.
- Architecture: client requests route through a front-end server to a **Bigtable cluster**; each **node** manages specific requests and handles **tablets** (shards of the table), physically stored in **SSTable format on Colossus** (Google's distributed file system).
- Adding nodes increases capacity/throughput. **Tablets can move between nodes without copying data**, because nodes only store metadata — actual data durability comes from Colossus, not the nodes themselves.
- **Open-source compatible**: speaks the **HBase API**, so it drops into existing Hadoop/HBase/Beam/Spark tooling with minimal rework.
- **Per-node throughput** is roughly **10,000 operations/second** (read+write combined) — adding nodes scales this close to linearly.
- **Backups**: Bigtable can back up a table's schema + data and restore it to a **new table** later — the standard recovery path after accidental deletion or app-level data corruption.
- **Encryption**: Google-managed keys by default; **CMEK** (customer-managed encryption keys) available for compliance-sensitive workloads.

**SLA depends on how many clusters you replicate across** — this is a genuinely testable number ladder:

| Replication setup | Availability SLA |
|---|---|
| Single cluster (1 zone) | 99.9% |
| Multi-cluster routing, 2 clusters | 99.99% |
| Multi-cluster routing, clusters across 3+ regions | 99.999% |

- Up to **4 replicated clusters** per instance, each zone/region acting as its own **primary** (all clusters can take reads and writes).
- **App profiles** control routing: **multi-cluster routing** sends each request to the geographically nearest cluster (lowest latency, and improves *read* throughput); **single-cluster routing** pins traffic to one cluster — useful for isolating workloads or needing read-after-write consistency, but doesn't reduce latency.
- Gotcha: replication does **not** increase write throughput — every write still has to propagate to every other cluster, so more clusters means more replication overhead, not more write capacity.

## Managed File Storage (alternative to Compute Engine persistent disks)

For workloads needing more advanced file storage/volume management than plain block storage:

- **Google-provided managed options**: Filestore Basic, Filestore Zonal, Filestore Regional, Google Cloud NetApp Volumes, Google Cloud Managed Lustre (for partners/HPC-style workloads).
- **Partner solutions**: NetApp ONTAP, Nasuni Cloud File Storage, Syscom storage powered by IBM.
- Use when: you have large-scale storage needs and want Google or a partner handling storage operations, or you need flexibility/features beyond basic Compute Engine persistent disk.

## Exam-relevant takeaways

- AlloyDB vs. Spanner vs. Cloud SQL: AlloyDB = enterprise Postgres-compatible performance tier; Spanner = global horizontal scale + strong consistency; Cloud SQL = simplest/cheapest, most hands-on management.
- Bigtable is the NoSQL answer for **massive-scale, low-latency, wide-column** analytical workloads — different niche from Firestore (real-time document/mobile-web apps) or BigQuery (SQL analytics warehouse).
- Managed file storage services are a distinct category from block storage (persistent disk) — know that Filestore/NetApp/etc. exist as an alternative when you need shared file-system semantics rather than a disk attached to one VM.
- Bigtable's SLA scales with replication topology: 99.9% (1 cluster) → 99.99% (2 clusters) → 99.999% (3+ regions) — a clean, memorizable ladder likely to show up as a direct number-matching question.
- More clusters = better read latency/throughput (via multi-cluster routing) but **not** better write throughput — writes must replicate everywhere regardless of cluster count.

See also: [[10-Managed-Databases]], [[12-BigQuery-Firebase-PubSub]]
