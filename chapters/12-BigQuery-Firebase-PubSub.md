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

## Exam-relevant takeaways

- BigQuery = the SQL analytics warehouse; know its ingestion formats (no Excel) and that it's positioned as serverless/no-infrastructure.
- On-demand (pay-per-byte-scanned) vs. flat-rate (reserved slots) query pricing is a classic exam pairing — loading/exporting data is never charged either way.
- Firebase = opinionated PaaS bundle for app developers, not a raw infra service — and has a real migration-lock-in risk worth remembering for architecture questions.
- Pub/Sub = decoupled async messaging via topics + subscriptions; a classic building block for event-driven architectures paired with Cloud Functions/Cloud Run.

See also: [[11-AlloyDB-Bigtable-FileStorage]], [[13-Block-Storage]]
