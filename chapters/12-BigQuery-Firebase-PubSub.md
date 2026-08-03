---
tags:
  - gcp-ace
  - bigquery
  - firebase
  - pubsub
  - analytics
  - messaging
video-timestamp: "04:41:20 - 04:59:00"
related:
  - "[[11-AlloyDB-Bigtable-FileStorage]]"
  - "[[cheatsheet-database-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/query-big-bigquery-cheat-sheet"
---

# Chapter 12 — BigQuery, Firebase & Pub/Sub

## BigQuery

Serverless, fully managed **data warehouse and analytics engine** — repeatedly called out in the course as the single best-in-class service across all of GCP, and arguably the only "truly serverless" data warehouse compared to competitors' offerings.

- Access via **BigQuery Studio**: run SQL directly in an editor, browse datasets/tables via UI, or use CLI/APIs.
- Data flow: ingestion (from Cloud Storage, Google Sheets, databases, apps, file uploads, or even other BigQuery datasets) → transform/refine → output to BigQuery or Cloud Storage → analyze via BigQuery, BigQuery ML, or downstream BI tools (Looker, Google Data Studio, partner BI tools like Qlik, or export to AI platforms).
- Key features: serverless/no infra management, real-time streaming ingestion, handles structured **and** unstructured data, multi-cloud analytics support via open table formats like **Apache Iceberg**, columnar storage for fast queries, built-in ML, centralized security/governance/encryption, and flexible pricing (on-demand or reserved/slot-based).
- Supported import formats: CSV, JSON, Avro, Parquet, Google Sheets. **Excel is explicitly not supported.**
- **BI Engine** = in-memory acceleration for subsecond, high-concurrency queries (dashboards/BI tools); **BigQuery Omni** = run BigQuery analysis against data sitting in AWS/Azure without moving it — both are add-ons on top of core BigQuery, not separate products.
- **Pricing**: storage is billed by data volume; queries are either **on-demand** (pay per byte scanned) or **flat-rate/reserved slots** (fixed capacity, predictable cost) — loading and exporting data is always free.

## Firebase

Google's fully managed platform for **rapid mobile/web app development** — a PaaS built on serverless tech, and best understood as a broad opinionated bundle: Cloud Firestore, ML, Cloud Functions, Authentication, Hosting, Cloud Storage, Realtime Database, Crashlytics, Performance Monitoring, Test Lab, App Distribution, Google Analytics, in-app messaging, predictions, A/B testing, Cloud Messaging, Remote Config, Dynamic Links.

- Positioned as GCP's answer to **AWS Amplify** — for developers who want a convenience-first, opinionated app platform rather than assembling raw infrastructure-as-a-service pieces.
- Trade-off flagged in the course: Firebase is great to build in, but **migrating off Firebase back to plain Google Cloud is considered difficult** — worth knowing as a lock-in consideration for architecture decisions.

## Pub/Sub

Asynchronous messaging service — topic/subscription model.

- Create a **topic**, optionally with a **default subscription** attached; can optionally enforce a schema on published messages.
- **Subscribers** pull (or can be pushed) messages from a subscription tied to a topic; multiple subscriptions can exist per topic for fan-out.
- Programmatic use follows the typical publish/subscribe pattern: a publisher process pushes messages to a topic; a separate subscriber process listens/pulls from the subscription — commonly run as two independent processes/services.
- No built-in UI for casually inspecting message contents mid-flight the way some other providers offer — you generally interact with message data via code/SDK, not the console.
- **Pub/Sub Lite** exists as a separate, lower-cost variant requiring separate enablement (mentioned only in passing — not detailed).
- Publisher-to-subscriber cardinality is flexible: many-to-one, many-to-many, and one-to-many patterns are all supported, which is what makes Pub/Sub a natural fan-out/fan-in point between decoupled services.
- Common ingestion sources feeding into Pub/Sub for stream analytics: mobile app events, web events, database change streams, and IoT device telemetry — the pattern is generally "ingest via Pub/Sub, then process with Dataflow into BigQuery or another analytics sink" (see [[26-Data-Analytics-and-ETL-Services]]).

## Pub/Sub delivery semantics and operations

The chapter above covers the topic/subscription model; these are the operational details questions actually turn on.

- **Delivery guarantee is at-least-once by default** — a message may be delivered more than once, so subscribers must be **idempotent**. (An exactly-once delivery option exists for pull subscriptions in a single region.) A scenario naming "at least once delivery" plus "consumers scale independently of producers" plus "durable buffering during spikes" is describing Pub/Sub itself, not a queue you build.
- **Pull vs. push**: with **pull**, the subscriber requests messages and acknowledges them (best for high throughput and when the subscriber controls its own rate — e.g. autoscaled Cloud Run or GKE workers). With **push**, Pub/Sub sends each message as an HTTP POST to an endpoint (best for serverless targets and simple integrations, but delivery rate is controlled by Pub/Sub's flow control).
- **Ack deadline** — how long a subscriber has to acknowledge before the message is redelivered (default 10s, extendable to 10 minutes; client libraries auto-extend for long processing).
- **Message retention and replay**: a subscription retains unacknowledged messages for up to 7 days; enabling **message retention on the topic or subscription** plus a **seek** operation lets you **replay** already-acknowledged messages to a past timestamp or a saved **snapshot**. This is the "ability to replay messages" capability that distinguishes Pub/Sub from a fire-and-forget notification service.
- **Dead-letter topics** — after N delivery attempts, a message is forwarded to a dead-letter topic instead of being retried forever; pair with an exponential **retry policy**.
- **Ordering keys** — messages sharing an ordering key are delivered in publish order within a region; ordering is off by default because it constrains throughput.
- **Schemas** (Avro or Protocol Buffers) can be attached to a topic to validate published messages.
- **Pub/Sub Lite** is a separate, cheaper, zonal/regional service with pre-provisioned capacity — lower cost per GB, but you manage capacity and it lacks many Pub/Sub features.
- Fan-out is per **subscription**: one topic with three subscriptions delivers every message to all three independent consumers. One subscription shared by many workers load-balances across them instead. That distinction decides "many independent services must each react to the event" questions.

## BigQuery operations: cost control, partitioning and diagnostics

- **Estimating query cost before running**: `bq query --dry_run` (or the console's byte estimate) reports how many bytes the query *would* scan without executing it; convert that to dollars with the **Pricing Calculator**. Under on-demand pricing you pay per byte **scanned**, not per row returned, which is why `SELECT *` on a wide table is expensive and selecting fewer columns is the primary cost lever.
- **Partitioning and clustering** are the structural cost levers. Partition a table by ingestion time, a `DATE`/`TIMESTAMP` column, or an integer range so a filtered query scans only the relevant partitions; cluster on frequently filtered/joined columns to further prune blocks. **Require a partition filter** to stop users from accidentally scanning the whole table.
- **Table and partition expiration**: a table can carry an expiration time, and a dataset can set a **default table expiration** so data self-deletes after a retention period — the simplest answer for "keep this data exactly 2 years." Partition expiration does the same at partition granularity.
- **External tables / BigLake** let BigQuery query files left in Cloud Storage (CSV, JSON, Avro, Parquet, Iceberg) **without loading them**. When a scenario wants low ongoing storage cost for rarely-analysed raw data — e.g. quarterly trend analysis over log archives — the cost-efficient answer is *keep the files in Cloud Storage and query or load them only when analysis runs*, not load everything into BigQuery storage permanently.
- **Slots and quotas**: on-demand queries draw from a shared slot pool with per-project concurrency limits; reservations (flat-rate) buy dedicated slots. A `quotaExceeded` error is diagnosed by querying the **`INFORMATION_SCHEMA`** views (e.g. `INFORMATION_SCHEMA.JOBS_BY_PROJECT`) to see what consumed the quota, and by **viewing errors in Cloud Monitoring**. Those two together are the standard answer pair for that failure.
- **Loading and exporting data is always free**; you pay for storage and for query bytes scanned (or for reserved slots).
- **Authorized views** expose a subset of a table's columns/rows to another dataset's users without granting access to the underlying table — the finer-grained alternative when `roles/bigquery.dataViewer` on the whole dataset is too broad.

## Exam-relevant takeaways

- BigQuery = the SQL analytics warehouse; know its ingestion formats (no Excel) and that it's positioned as serverless/no-infrastructure.
- On-demand (pay-per-byte-scanned) vs. flat-rate (reserved slots) query pricing is a classic exam pairing — loading/exporting data is never charged either way.
- Firebase = opinionated PaaS bundle for app developers, not a raw infra service — and has a real migration-lock-in risk worth remembering for architecture questions.
- Pub/Sub = decoupled async messaging via topics + subscriptions; a classic building block for event-driven architectures paired with Cloud Functions/Cloud Run.

- Pub/Sub is **at-least-once by default** (subscribers must be idempotent), retains unacked messages up to 7 days, and supports **replay via seek/snapshots** — that replay capability is what the "guaranteed delivery with ability to replay" questions are pointing at.
- Fan-out is per **subscription**: one subscription per independent consumer; workers sharing one subscription load-balance instead.
- Dead-letter topics, ack deadlines, ordering keys, and push-vs-pull are the operational knobs; Pub/Sub Lite is the cheaper, capacity-managed variant.
- `bq query --dry_run` estimates bytes scanned before you pay; partitioning, clustering, and selecting fewer columns are the real cost levers under on-demand pricing.
- **Table/dataset expiration** implements fixed retention automatically; **external tables** let you query files left in Cloud Storage without loading them — the cheap answer for rarely-analysed raw archives.
- A BigQuery `quotaExceeded` error is diagnosed with **`INFORMATION_SCHEMA` views** plus **errors in Cloud Monitoring**.

See also: [[11-AlloyDB-Bigtable-FileStorage]], [[13-Block-Storage]]
