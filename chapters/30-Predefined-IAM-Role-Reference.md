---
tags:
  - gcp-ace
  - iam
  - roles
  - reference
video-timestamp: "external-reference"
related:
  - "[[03-IAM-Fundamentals]]"
  - "[[05-Service-Accounts]]"
  - "[[25-Cloud-Identity-and-IAM-Operations]]"
sources:
  - "https://cloud.google.com/iam/docs/understanding-roles"
  - "https://cloud.google.com/iam/docs/best-practices-service-accounts"
---

# Chapter 30 — Predefined IAM Role Reference (Exam Cheat Sheet)

[[03-IAM-Fundamentals]] explains *how* IAM works — principals, roles, permissions, policies, conditions. This chapter covers the part the exam actually tests hardest: **which specific predefined role is the right answer for a given scenario.** A very large share of ACE questions are "pick the least-privilege role," and they name roles by their programmatic ID (`roles/bigquery.dataViewer`), not their console display name.

## The two rules that decide most role questions

Almost every least-privilege question is decided by two Google-recommended practices applied in this order:

1. **Grant to a Google Group, never to individual users.** If two answer options are otherwise identical and one grants to a group while the other grants per-user, the group answer is correct. The reasoning the exam wants: onboarding/offboarding becomes a group-membership change, the IAM binding never has to be touched, and administration stays constant as the team grows. This is why "rotating contractors every 90 days" appears so often in the scenario text — it's a signal for *group*.
2. **Pick the narrowest predefined role that fully satisfies the requirement.** The preference order is:
   - **Predefined role** — first choice. Curated by Google, kept up to date automatically as new permissions/APIs ship.
   - **Custom role** — only when *no* predefined role is narrow enough, and the scenario explicitly forbids anything extra (e.g. "must be able to start and stop VMs but must not change configuration"). Custom roles have real maintenance cost: you must manually keep them in sync as services add permissions.
   - **Basic role** (`roles/owner`, `roles/editor`, `roles/viewer`) — essentially never the right answer in a least-privilege question. `roles/viewer` in particular is a trap: it is *project-wide read across all services*, so it leaks Cloud Storage objects, logs, and everything else when the requirement was only "read BigQuery."

**Scope matters as much as the role.** The same role granted at bucket/dataset/instance level is more least-privilege than the same role at project level, which is more least-privilege than at folder or org level. A question that says "read-only access to *that one bucket*" wants the role bound **on the bucket**, not on the project.

## Naming: console display name vs. programmatic ID

The console shows friendly names; the API, `gcloud`, and exam answer options use the ID. Know both directions.

| Console display name | Programmatic ID |
|---|---|
| Viewer / Editor / Owner | `roles/viewer`, `roles/editor`, `roles/owner` |
| BigQuery Data Viewer | `roles/bigquery.dataViewer` |
| Storage Object Viewer | `roles/storage.objectViewer` |
| Compute Instance Admin (v1) | `roles/compute.instanceAdmin.v1` |
| Logs Configuration Writer | `roles/logging.configWriter` |
| Security Reviewer | `roles/iam.securityReviewer` |

Use `gcloud iam roles list` (optionally `--filter=`) or `gcloud iam roles describe ROLE_ID` to see the real IDs and their included permissions.

## BigQuery roles — the single most-tested family

| Role | What it actually grants | Common exam framing |
|---|---|---|
| `roles/bigquery.dataViewer` | Read dataset/table **metadata and data**; can run queries against data it can read | **The default correct answer** for "analysts must view and query data but not modify it" |
| `roles/bigquery.dataEditor` | dataViewer + create/update/delete tables and data | Wrong when the requirement says "must not modify or delete" |
| `roles/bigquery.dataOwner` | dataEditor + manage access on the dataset | Excessive for any read-only scenario |
| `roles/bigquery.jobUser` | Run jobs/queries **only** — grants *no* access to any data | Classic distractor: alone, the user can start a query but can't read any table |
| `roles/bigquery.user` | jobUser + create datasets + read metadata | Broader than dataViewer — allows creating resources, so it fails a strict read-only requirement |
| `roles/bigquery.resourceViewer` | View **metadata only** (dataset/table structure), not table contents | Distractor against dataViewer — can't actually query the data |
| `roles/bigquery.admin` | Full control over BigQuery | Only correct if the scenario genuinely asks for administration |

Two facts that resolve several questions at once: **BigQuery IAM is completely separate from Cloud Storage IAM**, so `roles/bigquery.dataViewer` confers zero access to objects in buckets (this is exactly how you let analysts query while keeping PII in Cloud Storage unreachable). And **`roles/viewer` at project level does typically include Cloud Storage read**, which is why it's the wrong answer in that same scenario.

## Cloud Storage roles

| Role | Grants |
|---|---|
| `roles/storage.objectViewer` | Read objects and list bucket contents — nothing else |
| `roles/storage.objectCreator` | **Create new objects only** — cannot read, list, overwrite, or delete |
| `roles/storage.objectAdmin` | Full control over objects (read, write, overwrite, delete) — but not bucket settings |
| `roles/storage.admin` | Full control over buckets *and* objects, including IAM on them |
| `roles/storage.legacyBucketReader` / `...Writer` | ACL-era compatibility roles; not the modern answer |

`objectCreator` is the precise answer for "VMs must upload logs to this bucket and nothing more" — `objectAdmin` fails because it also permits overwrite/delete. Note also that **granting a bucket-scoped role beats granting the same role at project level**, and that attaching a dedicated service account with `objectCreator` beats using the default service account with a broad access scope (access scopes can't express "create but not delete").

## Compute Engine roles

| Role | Grants |
|---|---|
| `roles/compute.viewer` | Read-only view of Compute resources |
| `roles/compute.instanceAdmin.v1` | Full **instance lifecycle**: create, start, stop, delete, modify metadata/disks — but not networks/firewalls |
| `roles/compute.admin` | Everything in Compute Engine, including networks, firewalls, disks, images |
| `roles/compute.networkAdmin` | Networks, subnets, routes, VPN — but not firewall rules |
| `roles/compute.securityAdmin` | Firewall rules and SSL certificates |
| `roles/compute.osLogin` | OS-level SSH login via OS Login, **non-privileged** |
| `roles/compute.osAdminLogin` | OS Login with **sudo/administrator** rights |
| `roles/iap.tunnelResourceAccessor` | IAP-Secured Tunnel User — permission to open an IAP TCP tunnel (see [[27-Advanced-Networking-and-Connectivity]]) |

Exam-critical distinctions: `compute.osAdminLogin` grants *OS login*, not the ability to create/start/stop instances via the API — a very common distractor against `compute.instanceAdmin.v1`. And when the requirement is *only* start/stop with **no** configuration changes, `compute.instanceAdmin.v1` is too broad and the correct answer is a **custom role containing exactly `compute.instances.start` and `compute.instances.stop`**.

## IAM, security & audit roles

| Role | Grants |
|---|---|
| `roles/iam.serviceAccountUser` | Act as / attach a service account (does **not** grant that SA's own permissions to you directly, but lets you run things as it) |
| `roles/iam.serviceAccountTokenCreator` | Mint short-lived tokens / impersonate a service account — required for generating **signed URLs** (see [[23-Cloud-Storage]]) |
| `roles/iam.serviceAccountAdmin` | Create, delete, and manage service accounts |
| `roles/iam.policyViewer` | **Read IAM policies/bindings only** — the precise answer for "auditors must see who has what access, with no access to data" |
| `roles/iam.securityReviewer` | View security-relevant configuration across many services — broader than policyViewer |
| `roles/iam.organizationRoleAdmin` | Manage custom roles at the org level |
| `roles/cloudasset.viewer` | Read Cloud Asset Inventory metadata — surfaces some policy data, but broader than policyViewer and not IAM-specific |

## Logging & monitoring roles

| Role | Grants |
|---|---|
| `roles/logging.viewer` (Logs Viewer) | Read Admin Activity, System Event, and Policy Denied logs — **not** Data Access logs |
| `roles/logging.privateLogViewer` (Private Logs Viewer) | The above **plus Data Access logs** |
| `roles/logging.logWriter` | Write log entries (what agents/workloads need) — grants no read ability |
| `roles/logging.configWriter` | **Create and manage log sinks, buckets, and exclusions** |
| `roles/logging.admin` | Full Logging administration — too broad for a least-privilege answer |
| `roles/monitoring.viewer` / `roles/monitoring.editor` | Read / manage dashboards, alerting policies, uptime checks |

The canonical combination question: "must read audit log entries **and** create export sinks, minimum privilege at the org level" → **`roles/logging.viewer` + `roles/logging.configWriter`**. `logWriter` is wrong (it writes, it doesn't configure); `logging.admin` works but violates least privilege.

## Pub/Sub roles

| Role | Grants |
|---|---|
| `roles/pubsub.publisher` | Publish messages to a topic — nothing else |
| `roles/pubsub.subscriber` | Consume messages from a subscription |
| `roles/pubsub.viewer` | View topics/subscriptions and their config |
| `roles/pubsub.editor` | Create/manage topics and subscriptions |
| `roles/pubsub.admin` | Full control including IAM policy on topics/subscriptions |

"A VM must publish messages, avoid the default service account, minimum permissions" → dedicated service account + **`roles/pubsub.publisher`**, attached to the instance. `editor` and `admin` are the standard over-privileged distractors.

## Database roles

| Role | Grants |
|---|---|
| `roles/spanner.databaseUser` | Read **and write** data, and update schemas, in Spanner databases |
| `roles/spanner.viewer` | View instances/databases and monitoring metadata — read-only, **cannot** modify schemas or data |
| `roles/spanner.databaseAdmin` | Create/drop databases, manage database IAM |
| `roles/cloudsql.client` | Connect to a Cloud SQL instance (includes `cloudsql.instances.connect`) — what the Cloud SQL Auth Proxy needs |
| `roles/cloudsql.editor` / `roles/cloudsql.admin` | Manage instances / full administration |
| `roles/bigtable.user` / `roles/bigtable.reader` / `roles/bigtable.admin` | Read+write data / read-only data / full administration |

Note the cross-service trap: **Cloud SQL roles do not apply to Cloud Spanner** and vice versa — an answer option that grants "Cloud SQL Client" for a Spanner requirement grants literally nothing useful.

## Billing roles

Covered in full in [[06-Billing]]; the programmatic IDs are `roles/billing.creator`, `roles/billing.admin`, `roles/billing.user`, `roles/billing.viewer`, `roles/billing.costsManager`, and `roles/billing.projectManager` (Project Billing Manager).

## Exam-relevant takeaways

- **Group + narrowest predefined role** is the default shape of the correct answer. Per-user grants and custom roles both lose unless the question explicitly rules out predefined roles.
- `roles/viewer` (basic) is project-wide read across *every* service — it is the wrong answer whenever the scenario says the principals must not see some other service's data.
- `roles/bigquery.jobUser` runs queries but reads no data; `roles/bigquery.resourceViewer` reads metadata but no data; only `roles/bigquery.dataViewer` does both read-and-query.
- `roles/storage.objectCreator` = create only (no read/overwrite/delete); `roles/storage.objectAdmin` = full object control. Bind at bucket scope, not project scope, when the scenario names one bucket.
- `roles/compute.instanceAdmin.v1` = VM lifecycle without network control; `roles/compute.osAdminLogin` = OS-level sudo login only, no API lifecycle rights.
- `roles/iam.policyViewer` is the "auditors see bindings, not data" answer; `roles/iam.securityReviewer` and `roles/cloudasset.viewer` are the two broader distractors.
- `roles/logging.viewer` excludes Data Access logs — `roles/logging.privateLogViewer` is required for those. Sink creation needs `roles/logging.configWriter`.
- Roles are service-scoped: a role from one service (Cloud SQL) grants nothing in a sibling service (Spanner), even when the products look similar.

See also: [[03-IAM-Fundamentals]], [[05-Service-Accounts]], [[25-Cloud-Identity-and-IAM-Operations]], [[33-Security-and-Governance-Services]]
