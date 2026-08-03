---
tags:
  - gcp-ace
  - databases
  - cloud-sql
  - spanner
  - firestore
video-timestamp: "03:41:00 - 04:24:00"
related:
  - "[[09-Cloud-Run-and-Functions]]"
  - "[[cheatsheet-database-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/what-cloud-sql"
  - "https://cloud.google.com/blog/topics/developers-practitioners/what-cloud-spanner"
  - "https://cloud.google.com/blog/topics/developers-practitioners/all-you-need-know-about-firestore-cheatsheet"
---

# Chapter 10 — Managed Databases: Cloud SQL, Spanner, Firestore

## Cloud SQL

Managed **relational** database for MySQL, PostgreSQL, and SQL Server.

- Automatic failover with **read replicas**; point-in-time recovery for restores.
- Storage autoscaling up to **30 TB**, on SSD or HDD (persistent disk, or Hyperdisk as the newer preferred option).
- Encryption at rest and in transit; simple pricing based on CPU/memory/storage/traffic.
- **Requires the most hands-on management** of GCP's relational database options (vs. Spanner/AlloyDB), but is the most **cost-effective**.
- A Cloud SQL "instance" is actually a VM running your database engine, reachable via a **static IP** for a consistent application endpoint.
- High availability = a standby VM in a different zone that takes over if the primary fails.
- Hands-on gotcha: a Cloud SQL instance with a public IP is **not automatically reachable externally** — you must explicitly authorize client IP ranges (CIDR) under network/connections settings, even though it looks reachable from the instance overview. This trips people up because the UI can look "ready" while networking still needs configuring.
- The console also has a **built-in in-browser SQL editor** (with Gemini Code Assist integration) as an alternative to connecting via an external client like a desktop DB tool.

**Quick extra facts (good for recall):**

- HA option carries a **99.95% SLA**.
- **Cross-region read replicas** exist specifically to protect against a whole-region failure (separate from the same-region HA standby).
- **Cloud SQL Insights** — a free, built-in tool that diagnoses slow/problematic queries without extra setup.
- **Database Migration Service (DMS)** — free, serverless tool for moving MySQL/PostgreSQL into Cloud SQL from on-prem, Compute Engine, or another cloud (including AWS RDS). Connects via IP allowlisting, a reverse SSH tunnel through a Compute Engine VM, or VPC peering; replicates continuously for minimal-downtime cutover.

## Cloud Spanner

Fully managed relational database that is **both strongly consistent and horizontally scalable** — Google markets it as solving the traditional trade-off between the two.

- Uses **TrueTime**, Google's atomic-clock-based synchronization system, to guarantee globally consistent reads and distributed transactions across regions.
- Automatically handles replication, sharding, and performance scaling based on load/data size.
- Query language: originally Google's own SQL dialect; now also offers **PostgreSQL-compatible** interface — but compatibility is imperfect (unlike AlloyDB, which is described as working essentially natively with Postgres tooling). Expect some friction if you assume full Postgres compatibility.
- Architecture: data lives in a **regional (or multi-region) instance**, distributed across multiple zones for fault tolerance; each zone has **compute nodes** that handle query processing while maintaining strong consistency via TrueTime; data itself is stored durably and replicated **synchronously** across zones.
- Pricing note: **not cheap** — billed per node/hour (course example: ~$1/hour for a single node), reflecting its "fully managed, always-on, globally consistent" positioning.
- Note: despite being positioned as relational/SQL-capable, Spanner is described in the course as technically a NoSQL engine underneath that layers relational/SQL access on top.

**How Spanner actually splits and reads data (good mental model, not just marketing):**

- Each table is sorted by primary key and cut into **splits** (key ranges) — an empty table is one split; splits divide further and rebalance automatically as data/load grows (**dynamic resharding**).
- Every split is managed by a **Paxos group** spanning the 3 zones. One zone is elected **leader** for that split (handles writes); the others serve reads. Different splits can have different leader zones, spreading write load across the whole cluster.
- Two read types: a **strong read** always asks the leader for the latest committed timestamp before answering (slower, always current); a **stale read** accepts data that's up to N seconds old and — once staleness tolerance hits ~15 seconds — can usually skip asking the leader entirely (faster, still safe for read-heavy/less time-sensitive queries).
- No row locking is needed for reads under this model, which is a big part of why Spanner scales reads so well.

## Cloud Firestore

**NoSQL document database**, conceptually similar to MongoDB — schemaless collections of documents where sibling documents in the same collection don't need identical fields. Well suited to **real-time** application data.

- Two mode choices at creation: **Firestore Native** (full real-time/server/web/mobile SDK feature set) vs. **Datastore-compatibility mode** (for workloads migrating from the legacy Datastore product).
- Security rules control default access: **open** (anyone can read/write for a time-limited window — fine for prototyping) vs. **restrictive/locked-down** (deny all by default, recommended starting posture).
- Regional or multi-region deployment choice at creation.
- Access patterns: mobile/web client SDKs (iOS, Android, Flutter, web) for direct client access, or server-side **Admin SDKs** for backend access — pick based on whether you're building a client-facing real-time app or a backend service.
- Important naming distinction: **Firestore ≠ Firebase.** Firestore is technically a component within the broader Firebase product family, but it's also directly accessible/usable as a standalone Google Cloud database service outside of a full Firebase app setup.
- Headline numbers worth remembering: **99.999% availability**, built-in **offline support** for mobile/web clients (app keeps working without a connection, syncs later), and **Native mode** scales to roughly **10,000 writes/second** and over a million concurrent connections. **Datastore mode** trades that direct client connectivity away for unlimited server-side write scaling.
- Data model recap: everything lives in **documents** grouped into **collections**; documents can point to **subcollections** but never nest documents directly. Because of this, every query is "shallow" — fetching a document never drags in its subcollections, which keeps reads predictable and cheap.

### Firestore backup and restore

Firestore's backup story has two distinct mechanisms, and the exam-relevant point is knowing they're not the same thing:

- **Managed backups**: a native, schedule-based backup feature — you define a daily and/or weekly backup schedule with a retention period, and Firestore handles taking and retaining the backups automatically. Restoring creates a **new** database populated from the backup (it does not restore in place over the existing database), which matters if a scenario implies "restore without disturbing the current live database."
- **Export/import to Cloud Storage**: an on-demand operation (`gcloud firestore export` / `gcloud firestore import`, or the equivalent Admin SDK/console action) that dumps some or all collections into a Cloud Storage bucket in Firestore's own export format, and can later be imported back into the same or a different Firestore database. This is the mechanism used for one-off backups before a risky migration, moving data between projects/environments, or feeding Firestore data into a separate analytics pipeline (export output can also be loaded into BigQuery).
- Both mechanisms operate at the database level relative to Cloud SQL's instance-level backups — there's no per-document or per-collection backup schedule, though export/import can be scoped to specific collections when you don't want the whole database.
- Point-in-time recovery (PITR) is also available as a separate opt-in feature, letting you query the database's state at a specific timestamp within a retention window — conceptually closer to Cloud SQL's PITR than to either backup mechanism above.

## Exam-relevant comparison

| | Cloud SQL | Spanner | Firestore |
|---|---|---|---|
| Data model | Relational (MySQL/Postgres/SQL Server) | Relational-on-NoSQL, globally consistent | NoSQL document (MongoDB-like) |
| Scale | Vertical + read replicas | Horizontal, global | Horizontal, real-time |
| Management overhead | Highest (you manage the instance/VM) | Low (fully managed) | Low (fully managed) |
| Cost | Most cost-effective | Most expensive | Usage-based, generally cheap for small workloads |
| Best fit | Traditional relational workloads, cost-sensitive | Global-scale, strongly-consistent transactional apps | Real-time apps, mobile/web-first apps, flexible schema |

**Exam-relevant note:** Firestore backup/restore comes in two forms — scheduled **managed backups** (restore creates a new database, doesn't overwrite the live one) and on-demand **export/import** to Cloud Storage (used for migrations, cross-project copies, or BigQuery ingestion) — plus a separate opt-in point-in-time recovery feature. Don't conflate this with Cloud SQL's instance-level backup/restore model.

**Exam-relevant note:** if a scenario asks "what's the easiest way to move an existing MySQL/PostgreSQL database into Cloud SQL," the answer is **Database Migration Service**, not a manual dump/restore — it's free and built for exactly that. If a scenario is about Spanner read performance and mentions tolerating slightly-stale data for lower latency, that's pointing at **stale reads**, not strong reads.
## Backups, replicas and scaling — the operational details

### Cloud SQL

- **Automated backups** run in a configurable daily window and are retained for a set number of days; **on-demand backups** can be taken any time. Backups are instance-level.
- **Point-in-time recovery (PITR)** requires **binary logging** (MySQL) or WAL archiving (PostgreSQL) to be enabled — the answer for "restore to any point in time" is *Cloud SQL with binary logging turned on*, not backups alone (see [[28-Compute-Hardening-and-Specialized-Instances]] for what binlogs actually contain).
- **High Availability** provisions a **standby instance in a second zone in the same region** with synchronous replication and automatic failover — enable it when the requirement is "stay writable and available if a zone fails." It carries a 99.95% SLA and roughly doubles cost.
- **Read replicas** are a different mechanism: they serve read traffic and can be **cross-region** for regional disaster recovery, but they do not automatically fail over. A read replica can be manually **promoted** to a standalone primary.
- **Maintenance windows** let you pin when Google applies updates (day + hour), with a deny-period option for freeze windows.
- **No CPU autoscaling.** Cloud SQL storage can auto-grow, but vCPU/memory changes require editing the instance (which restarts it). If an answer option offers "enable CPU autoscaling for Cloud SQL," it doesn't exist.
- Connect via the **Cloud SQL Auth Proxy** (IAM-based, no IP allowlists, no cert management) rather than authorized networks wherever possible.

### Cloud Spanner

- **Backups** are a native, first-class feature: on-demand or **scheduled backup schedules**, retained up to a year, restored with the native restore operation into a new database. This is the right answer for "protect against accidental deletion and regional outage while keeping recovery time low" — preferable to exporting to Cloud Storage, which is slower to restore.
- **PITR** is separately configurable (retention up to 7 days) for finer-grained recovery.
- **Capacity** is expressed in **nodes** or **processing units** (1 node = 1,000 PUs). Spanner has no built-in native autoscaler as a simple checkbox in the classic exam framing — the documented pattern is a **Cloud Monitoring alert on CPU utilization triggering a Cloud Run/Cloud Function webhook that adjusts processing units** (Google also publishes a managed Autoscaler tool built on exactly this shape).
- **Multi-region instance configurations** are what give cross-region availability and are chosen at instance creation.

### Firestore

Recap of the three recovery mechanisms so they aren't conflated: **managed backups** (scheduled, restore creates a *new* database), **export/import to Cloud Storage** (on-demand, scoped to collections, usable across projects and loadable into BigQuery), and **PITR** (query state at a past timestamp within the retention window).


- Cloud SQL **PITR requires binary logging** — "restore to any point in time" is *Cloud SQL with binary logging enabled*, not backups alone.
- Cloud SQL **HA** = automatic failover to a standby in another zone (survives a zone outage); **cross-region read replicas** = regional DR, manual promotion. They solve different problems.
- Cloud SQL has **no CPU autoscaling** — storage auto-grows, compute does not.
- Spanner has native **scheduled backups and restore** (up to a year's retention) plus separate PITR; capacity autoscaling is built from a Monitoring alert driving a webhook that adjusts processing units.

See also: [[cheatsheet-database-comparison]], [[09-Cloud-Run-and-Functions]]
