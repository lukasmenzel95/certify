---
tags:
  - gcp-ace
  - anthos
  - workflows
  - vertex-ai
  - memorystore
video-timestamp: "external-reference"
related:
  - "[[20-VPC-Networking]]"
  - "[[12-BigQuery-Firebase-PubSub]]"
  - "[[00-Executive-Summary]]"
sources:
  - "https://cloud.google.com/anthos"
  - "https://cloud.google.com/workflows"
  - "https://cloud.google.com/solutions/contact-center-ai-platform"
  - "https://cloud.google.com/vertex-ai/docs/tabular-data/forecasting-overview"
  - "https://cloud.google.com/memorystore"
---

# Chapter 29 — Specialized Platform Services

A grab-bag of higher-level managed services that round out the platform: hybrid/multicloud fleet management (Anthos), serverless orchestration (Workflows), conversational AI for support (Contact Center AI), demand forecasting (Vertex Forecast), and in-memory caching (Memorystore).

## Anthos — hybrid and multicloud fleet management

Anthos is Google Cloud's managed application platform for consistently deploying, securing, and operating workloads that span your own data centers, other public clouds, and Google Cloud itself. It targets the pain of hybrid/multicloud sprawl: different proprietary stacks per environment, duplicated policy enforcement, and fragmented monitoring/logging that platform teams otherwise have to reconcile cluster by cluster.

- The core organizing concept is a **Fleet**: a logical grouping of Kubernetes clusters, regardless of which platform they run on, that lets you apply consistent configuration, policy, and compliance rules across the group rather than managing each cluster individually.
- Anthos abstracts cluster/container management away from application teams so they can focus on shipping code (with CI/CD layered on top of fleets), while giving platform administrators a single place to monitor, enforce policy, and get an out-of-the-box structured view of services and clusters across the whole environment.
- **Migrate for Anthos** helps move applications running in VMs into modern containerized environments running on the platform.
- Deployment options vary depending on where your infrastructure already lives — on Google Cloud, on-premises via Anthos on-prem/bare metal, or on other public clouds.

## Workflows — serverless orchestration for services and APIs

Workflows is a fully managed, serverless orchestration engine for chaining together Google Cloud services and external HTTP APIs into a single reliable, observable process — think "glue" between Cloud Run, Cloud Functions, BigQuery, Pub/Sub, and third-party APIs, without you managing any infrastructure.

- Workflows are authored in **YAML or JSON** as a named sequence of steps, executed by a stateful engine that checkpoints progress after each step (durable across zone outages) and supports default or custom **retry policies** and error handling.
- Executions can **wait up to one year** — useful for polling long-running operations or implementing human-in-the-loop approval steps via HTTP callback URLs generated inside the workflow.
- Triggers can be event-driven (via Eventarc — e.g., a new Cloud Storage upload or Pub/Sub message), scheduled (via Cloud Scheduler), or invoked programmatically/via the console/CLI/Terraform.
- Authentication to other Google Cloud services is handled automatically through the workflow's attached service account — no manual credential wiring needed.
- Pricing is pay-per-step: a free tier (5,000 internal steps and 2,000 external HTTP calls per month) then a small per-1,000-step charge, with nothing charged while a workflow is idle/waiting.
- Common use cases: microservice/API orchestration (e.g., a receipt-processing pipeline: Cloud Storage upload → Document AI → conditional approval via a function → Firestore record), business process automation (order fulfillment with shipment tracking and escalation), data/ML pipeline sequencing, and scheduled IT process automation (e.g., a monthly compliance-remediation workflow).
- Distinct from [[26-Data-Analytics-and-ETL-Services|Cloud Composer]]: Workflows is a lighter-weight, YAML/JSON-defined orchestrator aimed at service/API chaining, while Composer is a full Apache Airflow environment built around Python-defined DAGs — pick Workflows for simpler service-glue scenarios and Composer for complex, code-heavy data pipeline DAGs.
- **Orchestration vs. choreography**: Workflows is Google's answer for **orchestration** (one central controller sequencing calls to services); **Pub/Sub and Eventarc** are the answer for **choreography** (services react to events independently, no central controller). Rule of thumb: orchestration inside one microservice's own logic, choreography between separate microservices.
- **Cloud Tasks vs. Pub/Sub**: Pub/Sub is implicit invocation (publish an event, subscribers just react); Cloud Tasks is explicit invocation (the caller names a specific target endpoint and controls scheduling/rate/retries/dedup directly).

## Contact Center AI — conversational AI for customer support

Contact Center AI is Google Cloud's platform for building AI-driven customer support experiences, aimed at reducing call-handling costs while improving customer experience. It's composed of a few cooperating pieces:

- **Conversational core**: the underlying speech-to-text, text-to-speech, and NLP models that power understanding and response generation.
- **Virtual agent** (built on Dialogflow): a point-and-click interface for designing conversational flows, which then uses machine learning to hold natural, human-like conversations and resolve simple requests automatically by connecting to backend systems.
- **Agent Assist**: when a call needs a human, this gives the live agent real-time, step-by-step guidance pulled from a knowledge base, so they can resolve more complex issues faster.
- **Insights**: analyzes voice, chat, and IVR interaction logs to surface the underlying drivers of contact volume and help continuously improve the customer experience and CSAT scores.

The overall flow: a customer's call or chat is routed into Contact Center AI, the virtual agent tries to understand intent and resolve it directly; if it's escalated to a human, that agent sees the conversation transcript plus live knowledge-base suggestions; and Insights aggregates the resulting logs for ongoing improvement.

## Vertex Forecast — automated time-series forecasting

Vertex Forecast (part of Vertex AI) is a managed forecasting service for business problems like demand planning, call-volume prediction, hotel occupancy, or hospital bed capacity — anywhere you need to project a metric forward in time.

- Distinguishes **univariate** datasets (a single time series, like the classic monthly-airline-passengers example) from **multivariate** ones, where an organization needs to forecast large numbers of related series simultaneously (e.g., demand for thousands of SKUs across hundreds of locations).
- Classical statistical approaches like **ARIMA** (available in BigQuery ML as an enhanced "ARIMA+" model) work well for univariate forecasting, but Vertex Forecast is built around **deep learning as a Global Forecasting Model (GFM)**: rather than training a separate model per series, one model trains simultaneously across hundreds or thousands of related series, letting it learn shared patterns and correlations — which also makes it well suited to short-lifecycle or "cold start" forecasting problems where a new series has little history of its own.
- Uses **AutoML-style neural architecture search** to automatically preprocess time-series data and evaluate many candidate deep-learning architectures (e.g., transformer- and dilated-convolution—based designs) in parallel, using time-series-aware cross-validation so the tuning process doesn't leak future information into model selection.
- Integrates with Vertex AI Workbench and Vertex AI Pipelines to move from experimentation to production deployment faster than hand-built forecasting pipelines.

## Memorystore — fully managed in-memory data store

Memorystore is Google Cloud's fully managed in-memory data store for **Redis** and **Memcached**, aimed at applications (gaming, ad tech, fraud detection, social/media platforms) that need sub-millisecond latency at scale. Google handles provisioning, replication, failover, and patching, backed by a 99.9% SLA.

- **Memorystore for Redis** offers a **Basic tier** (single instance, cheapest, acceptable for pure caching where a cold restart/full flush is tolerable) and a **Standard tier** (replicated across two zones with automatic failover, for workloads needing high availability — including using Redis as a genuine key-value store, not just a cache).
- **Memorystore for Memcached** is provisioned per-node (vCPU/memory per node), scaling to clusters as large as 5 TB supporting millions of QPS.
- Security: runs inside your VPC on a private IP (no public internet exposure), integrates with IAM, and Redis instances additionally support instance-level AUTH and in-transit encryption; compliant with HIPAA, FedRAMP, and SOC2.
- Because it's built on open-source Redis/Memcached, existing applications can typically point at Memorystore with no code changes, and Redis instances support import/export for migrating existing data in.
- Typical use cases: session stores and query/page caching, gaming leaderboards (Redis Sorted Set for scores, Redis Hash for player profiles), and stream-processing state when paired with Dataflow and Pub/Sub (see [[12-BigQuery-Firebase-PubSub]]).

## Exam-relevant takeaways

- Anthos's core unit of management is the **Fleet** — a cross-platform logical grouping of Kubernetes clusters for consistent policy/config, not a single-cluster feature.
- Workflows = lightweight, YAML/JSON, pay-per-step service orchestration; Cloud Composer = full Airflow environment for code-heavy data-pipeline DAGs — a likely direct comparison question.
- Orchestration (Workflows) vs. choreography (Pub/Sub/Eventarc) is a conceptual pairing worth knowing by name; Cloud Tasks' explicit invocation is the direct contrast to Pub/Sub's implicit invocation.
- Contact Center AI's four pieces (conversational core, virtual agent/Dialogflow, Agent Assist, Insights) are each individually nameable and testable.
- Vertex Forecast's key differentiator vs. classical ARIMA is training one Global Forecasting Model across many related series at once, rather than one model per series — this is what makes it strong at cold-start/short-history forecasting.
- Memorystore = managed Redis/Memcached; know Basic tier (single instance, cache-only) vs. Standard tier (replicated, HA, usable as a real key-value store) as a direct exam pairing.

See also: [[20-VPC-Networking]], [[12-BigQuery-Firebase-PubSub]], [[00-Executive-Summary]]
