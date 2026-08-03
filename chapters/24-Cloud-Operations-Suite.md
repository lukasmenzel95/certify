---
tags:
  - gcp-ace
  - monitoring
  - logging
  - observability
video-timestamp: "10:51:06 - 11:07:41"
related:
  - "[[07-GCP-Interfaces]]"
  - "[[17-VM-Manager]]"
  - "[[23-Cloud-Storage]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/make-most-your-cloud-deployment-active-assist"
  - "https://cloud.google.com/recommender/docs/recommenders"
  - "https://cloud.google.com/monitoring/alerts"
  - "https://cloud.google.com/monitoring/alerts/using-alerting-ui"
  - "https://cloud.google.com/asset-inventory/docs/asset-inventory-overview"
  - "https://cloud.google.com/profiler/docs/about-profiler"
---

# Chapter 24 — Cloud Monitoring, Logging & Error Reporting

Collectively, GCP's observability tooling ("Cloud Operations Suite" umbrella).

## Cloud Monitoring

- Collects metrics and performance data to provide actionable insights, visualized via dashboards/charts; organizes data via **workspaces**; uses agents for VM-level monitoring; integrates tightly with Cloud Logging; supports GKE/Kubernetes monitoring; sends **alerts** on issues.
- **Alerting policy** workflow (hands-on): pick a metric (e.g. VM CPU **utilization**, distinct from raw "usage" — utilization is the percentage-based measure you typically want for threshold alerts), an aggregation window (e.g. rolling 1-minute) and aggregator function (e.g. mean), optionally scope the condition to a specific resource/region/metadata label, set a threshold condition (e.g. "utilization > 50%"), then attach a **notification channel** (email, SMS, Pub/Sub, etc. — at least one channel must exist before a policy can be created) and a severity level.
- Practical validation approach used in the course: install the `stress` (or newer `stress-ng`) Linux utility on a test VM and deliberately spike CPU for a sustained period to confirm the alert actually fires end-to-end (including receiving the notification email) — a good general pattern for validating any alerting setup rather than trusting configuration alone.

### Managed Service for Prometheus

Teams already invested in **Prometheus** (the open-source metrics/alerting toolkit widely used with Kubernetes, with its own query language, PromQL) don't have to choose between staying on Prometheus or moving to Cloud Monitoring — **Managed Service for Prometheus** is Google's fully managed, horizontally scalable backend that stores Prometheus-format metrics inside Cloud Monitoring's storage while remaining queryable via standard **PromQL**, existing Prometheus-compatible dashboards (e.g. Grafana), and existing Prometheus alerting rules.

- Removes the operational burden of running and scaling your own Prometheus servers (sharding, storage retention, federation for multi-cluster setups) — Google handles ingestion and long-term storage.
- Metrics collected this way land in the same underlying store as native Cloud Monitoring metrics, so they can be viewed/alerted on from either the Cloud Monitoring console or PromQL-based tooling — a genuinely dual-interface system rather than a one-way migration.
- Works with GKE out of the box, and also supports self-managed Kubernetes and non-Kubernetes workloads via the OpenTelemetry/Prometheus collector.
- This is named directly in the official exam guide under monitoring/logging considerations ("Deploying Managed Service for Prometheus") — expect it as the answer whenever a scenario describes a team that already has Prometheus dashboards/alerts and wants to keep using them without self-hosting the metrics backend.

## Cloud Logging

- Centralized service for collecting, analyzing, and managing log data in real time from multiple sources into one repository; integrates tightly with Monitoring; supports platform, system, and application logs; supports exporting logs to external destinations.
- Core concepts: **Log Viewer** (displays logs per project), **log entry** (a single recorded event/status), **logs** (a named collection of entries with its own retention period).
- **Log types**:
  - **Audit logs** — who did what, where, when (see below, the most exam-relevant category).
  - **Access Transparency logs** — record actions taken by **Google staff** themselves (not your own users) — a compliance/transparency feature.
  - **Agent logs** — system-level logging from installed agents (e.g. Ops Agent).

### Cloud Audit Logs (the "who did what" layer)

Four audit log categories:

1. **Admin Activity** — direct, user-driven API calls/actions (console clicks, `gcloud` commands, etc.). Always on, not billed separately as a data-access concern.
2. **Data Access** — API calls specific to data services (e.g. reading/writing actual data, not just managing resources) — **must be explicitly enabled** because logging every data access at scale gets expensive (directly comparable to enabling AWS S3 data-event logging, which carries a similar cost/verbosity trade-off).
3. **System Event** — API calls made **indirectly by GCP systems themselves** on your behalf (e.g. a VM's own internal calls triggered as a side effect of an admin action), as distinct from the direct admin action itself.
4. **Policy Denied** — records access attempts that were **denied** due to a security policy/violation — useful for spotting misconfigured permissions or active intrusion attempts.

- Audit log entries are **immutable** once written — you cannot alter or hide the underlying record, only manage retention/visibility.
- Logs are viewed/queried in **Log Explorer** (time range picker + a query language) — conceptually GCP's equivalent of **AWS CloudTrail** for audit logs specifically, though Cloud Logging as a whole is broader than just audit logs.
- **Log buckets** store logs with a configurable retention period; can be "upgraded" to **Log Analytics**, which lets you link a log bucket to a **BigQuery dataset** for SQL-style querying over log data — most useful once you're already working with BigQuery elsewhere.
- **Retention & cost, concretely**: Admin Activity + System Event logs are retained **400 days** (fixed, free to ingest); Data Access + Policy Denied logs default to **30 days** (configurable 1–3650 days) and are **billed** once you exceed the free monthly ingestion allotment.
- **Who can view what**: the **Logs Viewer** role covers Admin Activity, System Event, and Policy Denied logs; **Private Logs Viewer** adds Data Access logs on top — the extra role exists specifically to gate the more sensitive log type separately.

## Error Reporting

- Real-time service that identifies, counts, and aggregates application errors so they're easy to detect and triage quickly, with instant alerting on new/newly-occurring errors.
- Integrates directly with Cloud Functions and App Engine Standard, plus general issue-tracking tool integration; supports Compute Engine, GKE, and App Engine Flexible workloads too.
- Supported languages: Go, Java, Node.js, .NET, PHP, Python.
- Conceptually comparable to third-party error-tracking tools like Rollbar or Sentry, but native to GCP and pre-wired into the rest of the platform's observability stack.

## Log buckets, Log Router & Log Analytics

- **Log buckets**: store/manage/query logs within Cloud Logging; support regional or multi-region storage; control retention, organization, and access.
- **Log Router**: routes logs to destinations based on filters — e.g. export logs to Cloud Storage, BigQuery, or Pub/Sub; the mechanism for directing specific log flows to the right processing/storage pipeline.
- **Log Analytics**: an upgrade path for a log bucket that enables advanced querying/visualization/filtering and integrates with **BigQuery** for complex queries over large log datasets — the practical pattern is: log bucket → upgrade to Log Analytics → link a BigQuery dataset → run SQL-style analysis. Most valuable once you're already using BigQuery elsewhere in the org.

## The broader Operations Suite umbrella

Cloud Monitoring and Logging sit inside a larger **Operations Suite** ("umbrella of umbrellas") that also includes:

- **Service level monitoring** — define and measure availability/performance/SLOs for cloud-powered applications.
- **Cloud Trace** — monitors and analyzes **latency** across apps: request handling time, performance, bottlenecks. Collects latency data from cloud resources, applications, and HTTP(S) load balancers; integrates with App Engine Standard; works across GCE/GKE/GAE and non-GCP environments; supports many languages. Most valuable for **microservices-style workloads** with lots of inter-service call hops. A **Trace Explorer** UI lets you browse collected traces. Not expected to be deep exam material, but know what it is and that it exists.
- **Cloud Profiler** — low-overhead continuous CPU/memory usage profiling to find optimization opportunities; requires a profiling agent; supports Go, Java, Node.js, Python (notably **not** Ruby). Overhead is small by design — under 5% during an actual collection window, amortizing to under 0.5% overall — and profile data is retained **30 days**. It's also a **VPC Service Controls**-supported service.
- **Cloud Debugger** — **deprecated**; don't expect it as a current-generation answer.
- An **Application Performance Management (APM)** capability is referenced at the Operations Suite umbrella level, suggesting a next-generation unified APM product layered over Trace/Profiler/Error Reporting — treat as an emerging area rather than a settled exam topic.

## Ops Agent (unified observability agent)

- Google's single, unified agent for both logging and monitoring on a VM — replaces older separate logging/monitoring agents (conceptually parallel to how AWS unified around the CloudWatch agent).
- Lightweight, low resource/performance overhead, works across common OSes.
- Installation is now essentially frictionless: a checkbox at VM-creation time, or a single **one-click "Install" button** in the console's Observability tab for existing VMs missing it (manual bash/curl install and Terraform-based rollout are also possible, but no longer necessary for most cases).
- Practical payoff observed hands-on: a VM **with** Ops Agent installed surfaces **process-level** and **detailed memory** metrics in the console that a VM **without** it does not — logs themselves appeared to be collected in both cases in this test, but the granular process/memory visibility specifically required the agent.
- **Why an agent is needed at all**: the VM hypervisor only knows how much memory is *allocated* to a VM, not how much of that allocation is actually *in use* — a distinction that can only be measured by a process running inside the guest OS itself, which is exactly what the Ops Agent (or any agent) provides.
- Three installation paths, in increasing order of scale: install locally on a single VM via SSH and a shell command; install across a fleet of VMs at once using an **agent policy** (a `gcloud`-defined rule that targets VMs by OS type/version and zone, with a matching API enabled in the project); or define that same agent policy as Terraform code, so installation and upgrades are versioned and repeatable rather than typed by hand each time. Agent policies also handle automatic upgrading of the agent on matched VMs going forward, not just the initial install.

## Additional details (official docs)

### Alerting policies, in more depth

An alerting policy has three moving parts: the **condition** (what to watch and the threshold that triggers a response), the resulting **incident** (a record of what was monitored and when the condition was met, useful for troubleshooting after the fact), and one or more **notification channels** (email, SMS, Slack, Pub/Sub, PagerDuty, and similar — how you actually hear about it).

Alerting policies can evaluate three categories of data: **metric-based** (time-series data from Cloud Monitoring), **log-based** (individual log entries matching a pattern), and **SQL-based** (results of a Log Analytics SQL query — useful for catching aggregate patterns across many log entries, e.g. "more than 50 WARNING-severity entries in the last 60 minutes"). Within metric-based conditions there are three condition types worth distinguishing: **metric-threshold** (value above/below a threshold for a retest window), **metric-absence** (fires when a time series has had no data for a window, up to 23.5 hours), and **forecasted metric-value** (predicts a future threshold violation within a 1-hour-to-7-day forecast window — e.g. warning that a disk will hit 80% usage sometime in the next 24 hours, before it actually happens).

Practical alert-trigger nuance: when a condition is evaluated across multiple time series (e.g. many VMs), you can choose whether **any** time series violating the threshold is enough, a **percentage** of them must violate it, a specific **number** must violate it, or **all** of them must violate it — a meaningful tuning lever between over-alerting and under-alerting on fleet-wide conditions.

### Active Assist — proactive, ML-driven optimization recommendations

Active Assist is Google's umbrella of recommenders that combine usage data, logs, and resource configuration with machine learning to proactively surface optimization opportunities across cost, security, performance, reliability, manageability, and sustainability — reducing the need for manual, project-by-project audits.

Representative recommenders: the **Idle VM recommender** flags VMs with sustained low CPU utilization and low network in/out over a 14-day window so they can be shut down or resized; similar idle-resource recommenders exist for Cloud SQL instances, IP addresses, persistent disks, and custom images. The **VM machine type recommender** suggests a better-fitting machine type (e.g., less memory) based on 8 days of CPU/memory utilization history. The **predictive autoscaler** goes further than a recommendation — it actively forecasts upcoming capacity needs from an instance group's CPU history (learning daily/weekly patterns) and creates VMs ahead of demand, rather than only reacting to it after the fact. The **unattended project recommender** flags entire projects that appear abandoned, addressing cost, security, and sustainability simultaneously, and even estimates the carbon-emission reduction from deleting one.

Recommendations surface in the Cloud Console's Recommendations Hub, in context on specific service pages, exportable to BigQuery for trend analysis, or programmatically via the Recommender API. Most Active Assist insights are generated at no additional cost.

### Cloud Asset Inventory — organization-wide metadata inventory

Cloud Asset Inventory is a global metadata inventory service for viewing, searching, exporting, monitoring, and analyzing Google Cloud resource metadata across a project, folder, or organization — the practical answer to "what do we actually have, and who can touch it" at scale.

- Typical uses: **resource discovery/management** (filter by location, creation time, tags, status), **change tracking** (an audit trail of how a resource's configuration drifted over time, up to 35 days of create/update/delete history), and **security/cost audits** (surfacing over-permissioned, publicly exposed, or unused resources).
- Supports **searching IAM allow policies** on resources and viewing **effective IAM policies** (who can actually do what, after inheritance) via Policy Analyzer — directly complementary to the IAM material in [[03-IAM-Fundamentals]].
- Can **export** full asset metadata snapshots to BigQuery (for SQL-style analysis) or Cloud Storage, and supports **monitoring asset changes in near-real time** via a Pub/Sub feed you subscribe to — useful for triggering automated responses to configuration drift.
- Metadata comes from several sources: the resource's own properties, policies attached to it (IAM, organization policy, Access Context Manager), and runtime information such as OS inventory data (tied into VM Manager — see [[17-VM-Manager]]).
- Update latency is normally described as eventual consistency, with most asset changes reflected within minutes.

## Logs-based metrics — turning log entries into alerts

A **logs-based metric** counts (or extracts a value from) log entries matching a filter, turning them into a Cloud Monitoring time series you can chart and alert on. This is the mechanism whenever a requirement is "alert me when *this thing appears in the logs*," because Monitoring alerts on metrics, not raw text.

- **Counter** metrics count matching entries; **distribution** metrics extract a numeric field from the entry into a histogram.
- Two flavours: **system** logs-based metrics (predefined) and **user-defined** ones you create from a Log Explorer filter.
- Labels can be extracted from the log entry so the metric is broken down by user, instance, or status code.

Worked example that appears in question banks: to be notified of **unapproved DDL (schema-change) statements against Cloud SQL**, create a logs-based metric in Cloud Logging filtering DDL statements out of the Cloud SQL audit logs, then create a Cloud Monitoring **alerting policy** on that metric. Scraping logs with a scheduled script or exporting everything to BigQuery and querying it periodically are the slower, higher-effort distractors.

Cloud Monitoring can also alert **directly on log entries** (log-based alerting policies) for simple "any matching entry" cases, and on **SQL results from Log Analytics** for aggregate patterns.

## Log Router, sinks, and exclusions — where logs actually go

- A **sink** = a **filter** + a **destination**. Destinations are **Cloud Storage** (cheap long-term archive), **BigQuery** (SQL analysis), **Pub/Sub** (stream to a third party or trigger processing), and **another Cloud Logging bucket** (including one in a different project).
- **Retaining audit logs for many years and running ad-hoc SQL over them → export to BigQuery.** Cloud Storage is cheaper for pure retention but gives no query surface; Pub/Sub is a transport, not storage.
- **Aggregated sinks** are created at the **folder or organization** level and capture logs from every project underneath in one place — the standard answer for centralised, org-wide log retention and compliance.
- Sinks route logs to a **separate project** — the clean way to give developers access to production *logs* without granting any access to production *resources*.
- Each sink has a **writer identity** (a service account) that must be granted write permission on the destination, or the sink silently fails.
- **Exclusion filters** drop high-volume, low-value entries before they're stored, which is the primary lever for controlling Logging ingestion cost.
- Creating and managing sinks requires **`roles/logging.configWriter`**; reading log entries requires `roles/logging.viewer`, plus `roles/logging.privateLogViewer` for Data Access logs.

## Finding things in Logs Explorer

Practical query patterns worth recognising:

- **"When was this resource created / who created it?"** → query the **Admin Activity** audit log for that resource type (e.g. `protoPayload.methodName="google.iam.admin.v1.CreateServiceAccount"` filtered to the Service Account resource). Admin Activity is always on, so this works retroactively without any setup.
- **"Which files did this user view, and what metadata did they change?"** → **Data Access** audit logs, filtered by principal — but only if Data Access logging was enabled on those buckets beforehand.
- **"Why was this request blocked?"** → **Policy Denied** logs.
- Filters combine resource type, log name, severity, principal email, and time range; saved queries and the `logName`/`protoPayload` fields are the usual building blocks.

## Custom and agent metrics

Cloud Monitoring's built-in metrics cover infrastructure; anything application-specific — request counts, queue depth, **third-party license counts**, business KPIs — is a **custom metric**, written either by the Ops Agent (via a configured receiver) or directly by the application through the Monitoring API/OpenTelemetry. The full "dashboard plus alerting" answer for an application-health scenario is therefore: **Cloud Monitoring dashboards for system status, agents/custom metrics for the application-specific series, and alerting policies on both** — no third-party tooling required.

## IAM Recommender and access reviews

The Active Assist family includes **IAM Recommender**, which analyses ~90 days of actual usage and recommends removing unused roles and permissions, and flags **unused service accounts**. It is the answer for "quarterly access reviews," "identify and clean up over-permissioned principals," and "find service accounts nobody has used in 90 days" — typically paired with **Cloud Audit Logs** (the immutable record of administrative actions), **Security Command Center** (anomaly and misconfiguration detection), and **Cloud Scheduler** when the cleanup itself must be automated on a cadence. See [[33-Security-and-Governance-Services]] for the wider Policy Intelligence toolset.

## Exam-relevant takeaways

- Know the four Cloud Audit Log categories (Admin Activity, Data Access, System Event, Policy Denied) — Admin Activity is always-on; Data Access must be explicitly enabled due to cost/volume.
- Audit logs are immutable — a governance/compliance point likely to appear as a "can this log be altered" distractor.
- Log Explorer = GCP's audit-log query interface, roughly analogous to AWS CloudTrail; Log Analytics = BigQuery-backed querying over log data once you upgrade a log bucket.
- Alerting policies need: a metric + aggregation window/function, a threshold condition, and at least one notification channel — a policy cannot be created without a channel already existing.
- CPU **utilization** (percentage-based) vs. **usage** (raw counter) is a meaningful distinction when building alert conditions.
- Log Analytics = the BigQuery-integration upgrade path for a log bucket; Log Router = filter-based export of logs to other destinations (Storage/BigQuery/Pub/Sub) — distinct mechanisms with distinct jobs.
- Trace = latency/bottleneck analysis (microservices-oriented); Profiler = CPU/memory usage profiling; Debugger = deprecated — know these apart, they're easy to conflate.
- Ops Agent = unified logging + monitoring agent, trivially easy to install (checkbox or one-click) — installing it is what unlocks process-level and detailed memory metrics.
- Alerting policy condition types: metric-threshold (over/under a value), metric-absence (no data arriving), forecasted metric-value (predicted future violation) — each solves a different monitoring problem.
- Active Assist = ML-driven proactive recommendations (idle VM/disk/IP, machine-type rightsizing, predictive autoscaling, unattended projects) — distinct from Recommender API, which is simply how you consume those recommendations programmatically.
- Cloud Asset Inventory = organization-wide metadata inventory with up to 35 days of change history, effective-IAM-policy lookups, and BigQuery/Cloud Storage export — the go-to answer for "what resources exist and who can access them" questions.
- Managed Service for Prometheus = a fully managed, Cloud Monitoring-backed home for Prometheus metrics — keeps PromQL/Grafana/existing alerting rules working without self-hosting Prometheus servers; named explicitly in the exam guide.
- Audit log retention/access: Admin Activity + System Event = 400 days fixed & free; Data Access + Policy Denied = 30 days default (configurable), billed past the free tier. **Logs Viewer** role excludes Data Access logs; **Private Logs Viewer** includes them.

- **Logs-based metrics** are how you alert on something appearing in the logs (e.g. unapproved DDL against Cloud SQL): create the metric from a Logging filter, then an alerting policy on that metric.
- A sink is a filter + destination: **BigQuery** for long retention with ad-hoc SQL, Cloud Storage for cheap archive, Pub/Sub for streaming. **Aggregated sinks** at folder/org level centralise logs; sinks into a **separate project** give developers production logs without production access. Sinks need `roles/logging.configWriter` and a writer identity with permission on the destination.
- Admin Activity audit logs are always on, so "when was this resource created" is answerable retroactively; Data Access logs only exist if enabled beforehand.
- Application-specific series (request counts, third-party license counts) are **custom metrics** from the Ops Agent or the Monitoring API — dashboards plus alerting policies cover the whole "system status and alerts" requirement natively.
- **IAM Recommender** drives access reviews and unused-service-account cleanup, typically alongside Cloud Audit Logs and Security Command Center.

See also: [[07-GCP-Interfaces]], [[17-VM-Manager]], [[23-Cloud-Storage]]
