---
tags:
  - gcp-ace
  - data-analytics
  - etl
  - dataflow
  - dataproc
video-timestamp: "external-reference"
related:
  - "[[12-BigQuery-Firebase-PubSub]]"
  - "[[23-Cloud-Storage]]"
  - "[[00-Executive-Summary]]"
sources:
  - "https://cloud.google.com/composer"
  - "https://cloud.google.com/dataflow/docs"
  - "https://cloud.google.com/dataproc"
  - "https://cloud.google.com/data-fusion/docs"
  - "https://cloud.google.com/datastream/docs"
  - "https://cloud.google.com/data-catalog"
  - "https://cloud.google.com/dataprep"
  - "https://cloud.google.com/bigquery/docs"
---

# Chapter 26 — Data Analytics & ETL Pipeline Services

Rounds out [[12-BigQuery-Firebase-PubSub]] with GCP's broader data-integration and pipeline-orchestration layer — the services that move, transform, and catalog data before or after it lands in BigQuery or Cloud Storage.

## The general pipeline shape

A typical GCP data pipeline follows five stages: **ingest** (get data in), **process/enrich** (transform it), **store** (data lake or warehouse), **analyze**, and **use/visualize**. Which service you reach for maps cleanly onto which stage you're solving for — this framing is a useful mental model for "which service do I pick" exam questions.

## Ingestion & migration

- **Storage Transfer Service**: moves data into Cloud Storage from other clouds, on-premises sources, or bucket-to-bucket within GCP, on a schedule; a managed alternative to scripting your own transfers.
- **`gsutil`**: open-source CLI for scripted, smaller-scale transfers directly into Cloud Storage (up to a few TB) — supports rsync-style incremental copies; largely superseded by Storage Transfer Service for anything recurring or large.
- **Transfer Appliance**: a physical shippable device — TA40 (40TB) or TA300 (300TB) — for migrating very large datasets where available bandwidth would make an online transfer impractically slow (illustrative example: ~1 PB takes about 40 days via appliance vs. roughly 3 years over a typical 100 Mbps link); data is copied locally, encrypted, shipped to Google, ingested, then erased from the device.
- **BigQuery Data Transfer Service (DTS)**: automates recurring, scheduled loading of data **into** BigQuery from supported SaaS sources (e.g. Google Ads, YouTube, Google Analytics, Google Merchant Center), external cloud storage, and third-party warehouses (e.g. Amazon Redshift, Teradata). Also powers **BigQuery dataset copies** and **scheduled queries** — not just external ingestion. Important asymmetry: DTS can load data into BigQuery but **cannot** be used to move data back out. A Data Delivery SLA applies to transfers between Google Cloud sources, but not to transfers originating from non-Google-Cloud sources.
- **Datastream**: a serverless **change data capture (CDC)** and replication service — streams row-level changes from a source database (Oracle, MySQL, PostgreSQL, and others) to a destination (BigQuery, Cloud Spanner, Cloud SQL, Cloud Storage, Pub/Sub) with low latency. Common uses: near-real-time analytics replication, low-downtime database migration, and event-driven architectures. Connectivity to the source can be via IP allowlisting, a forward SSH tunnel, or VPC peering/private connectivity over VPN/Interconnect.

## Processing & transformation

- **Dataflow**: a serverless, autoscaling batch **and** stream processing service built on the open-source **Apache Beam** SDK (portable pipeline code, written once in Java or Python). Core model: read data into a **PCollection** (parallel, immutable), apply one or more **transforms** (each producing a new PCollection), then write to a sink. Dataflow provisions and autoscales the worker VMs for you; its "streaming engine" separates compute from state/storage to improve autoscaling and latency. Also offers **Dataflow SQL** (build streaming pipelines using SQL from the BigQuery UI, joining Pub/Sub streams with Cloud Storage files or BigQuery tables) and prebuilt/custom **templates** for common jobs.
- **Dataproc**: managed **Hadoop/Spark** — spins up a cluster in around 90 seconds, versus the hours/days of standing up Hadoop infrastructure manually. Separates storage from compute (point it at Cloud Storage instead of HDFS by just changing file path prefixes), supports autoscaling and **ephemeral, per-job clusters** to control cost, and integrates with BigQuery, Bigtable, and Cloud Monitoring.
- **Data Fusion**: a visual, code-free/low-code **enterprise data integration** platform (ingestion, ETL, ELT, streaming) built on the open-source CDAP framework, executing pipelines on underlying Dataproc/Spark clusters. Offers 200+ connectors, built-in data lineage/metadata tracking, and data-quality/"data drift" handling. Positioned for ETL developers and data analysts who want a visual pipeline builder rather than hand-written code — often paired with Cloud Composer for orchestration.
- **Dataprep** (by Trifacta): a point-and-click **data wrangling** tool for the "prepare messy data" stage — covers discover → structure → clean → enrich → validate → publish, with ML-assisted transformation suggestions. Serverless; translates its visual "recipes" into Dataflow jobs or BigQuery SQL under the hood, so it scales the same way those services do.

## Orchestration

- **Cloud Composer**: a fully managed **Apache Airflow** service for authoring, scheduling, and monitoring workflows expressed as **DAGs** (Directed Acyclic Graphs — Python-defined task graphs with dependencies). Removes the operational burden of running Airflow yourself (install/patch/backup), adds autoscaling, and integrates natively with BigQuery, Dataproc, and other GCP services plus non-GCP systems via Airflow provider packages. Security options include private IP (no public internet exposure to the compute node), VPC Service Controls (perimeter against data exfiltration), CMEK (bring your own encryption key), and domain-restricted identity access.

## Governance, cataloging & data protection

- **Data Catalog**: a fully managed, search-driven **metadata management and data discovery** service (built on the same search technology behind Gmail/Drive) — lets you tag data assets with structured **tag templates** (owner, classification, retention policy, sensitivity) and search across both GCP-native and third-party data sources for a unified inventory view. Integrates directly with DLP for automatic sensitive-data tagging.
- **Cloud Data Loss Prevention (DLP)**: discovers and classifies sensitive data (structured or unstructured, batch or real-time) and can **de-identify** it via several methods: masking (replace characters with a surrogate), redaction (delete the value outright), replacement (swap in a fixed surrogate value), tokenization (reversible cryptographic encoding), bucketing (generalize into ranges, e.g. "low/medium/high"), date shifting (randomly offset date values), and time extraction (keep only specific date/time components). Typical pipeline: raw data → DLP inspection/tagging → Data Catalog and Security Command Center for governance visibility → tokenized/de-identified data stored for downstream use by analysts and engineers.

## Dataproc operational details

- **Graceful decommissioning** controls what happens when the autoscaler (or a manual scale-down) removes a worker: instead of killing it immediately, Dataproc waits for running work to finish, up to a configured **graceful decommission timeout**. If that timeout is *shorter* than a task's runtime, the task is killed and must be re-run elsewhere — which is why an aggressive scale-in policy can make total job time **longer**, not shorter. The fix in that scenario is to **raise the graceful decommissioning timeout above the longest shard/task duration** (e.g. > 75 minutes for 75-minute shards), not to disable autoscaling or add nodes.
- **Preemptible/Spot secondary workers** are the standard cost lever for fault-tolerant batch jobs — Dataproc treats them as secondary workers that hold no HDFS data, so losing one costs only in-flight work. "10 TB processed once a week, 2 hours per run, tolerant of interruption" → **Dataproc with preemptible/Spot instances**.
- **Ephemeral, per-job clusters** (create → run → delete) usually cost less than one long-lived cluster, and pair naturally with storing data in Cloud Storage rather than HDFS.
- Autoscaling policies set min/max primary and secondary workers plus scale-up/scale-down factors and cooldown periods.

## Exam-relevant takeaways

- Map services to pipeline stage: ingest (Storage Transfer Service, Transfer Appliance, BigQuery DTS, Datastream) → process (Dataflow, Dataproc, Data Fusion, Dataprep) → orchestrate (Cloud Composer) → govern/protect (Data Catalog, DLP).
- BigQuery Data Transfer Service moves data **into** BigQuery only — it is not a general export mechanism.
- Dataflow = serverless Beam-based stream/batch processing; Dataproc = managed Hadoop/Spark for teams already on that ecosystem — a likely direct comparison question.
- Datastream is specifically CDC/replication (row-level, near-real-time), distinct from a bulk one-time transfer tool.
- Data Fusion is the visual/low-code integration layer, built on Dataproc/Spark underneath — know it's not itself a processing engine.
- DLP's de-identification techniques (masking, redaction, replacement, tokenization, bucketing, date shifting) are a common area of confusion — know that tokenization is reversible (with the key) while redaction is destructive.
- Cloud Composer = managed Airflow; DAGs are the core orchestration abstraction.

- Dataproc **graceful decommissioning timeout** must exceed the longest task runtime, or aggressive scale-in kills work in flight and *lengthens* total job time.
- Preemptible/Spot secondary workers plus ephemeral per-job clusters are the standard Dataproc cost levers for interruption-tolerant batch jobs.

See also: [[12-BigQuery-Firebase-PubSub]], [[23-Cloud-Storage]], [[00-Executive-Summary]]
