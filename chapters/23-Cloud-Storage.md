---
tags:
  - gcp-ace
  - cloud-storage
  - object-storage
  - storage-classes
video-timestamp: "10:06:33 - 10:23:14"
related:
  - "[[13-Block-Storage]]"
  - "[[12-BigQuery-Firebase-PubSub]]"
  - "[[cheatsheet-storage-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/all-you-need-know-about-cloud-storage"
  - "https://cloud.google.com/security/encryption-at-rest/"
  - "https://cloud.google.com/transfer-appliance/docs/4.0"
---

# Chapter 23 — Cloud Storage (Object Storage)

## What Cloud Storage is

A fully serverless **object storage** service — no underlying disk sizing, availability, durability, or filesystem management required. Billed on storage-at-rest plus data retrieval/download, not on provisioned capacity. Terminology: files are called **objects**, folders are called **buckets**.

- Effectively unlimited storage with no minimum object size.
- Worldwide storage/accessibility with low latency (time-to-first-byte typically tens of milliseconds).
- Very high durability: **11 nines (99.999999999%)** annual durability.
- Geo-redundancy available when data is stored in a multi-region or dual-region bucket.
- The course flags storage classes as an area GCP tests **in more depth** than equivalent foundational certs from other providers — worth memorizing precisely.

## Storage classes

| Class | Best for | Minimum storage duration | Access cost pattern |
|---|---|---|---|
| **Standard** | Frequently accessed data, general/web app use, high-performance workloads | None | No retrieval cost; highest at-rest cost |
| **Nearline** | Data accessed ~once a month or less; backups | 30 days | Cheaper at-rest than Standard; some retrieval cost |
| **Coldline** | Rarely accessed data; disaster recovery backups | 90 days | Cheaper at-rest than Nearline, higher retrieval cost |
| **Archive** | Data accessed ~once a year or less; long-term compliance retention (e.g. 7-year accounting records) | 365 days | Lowest at-rest cost, **no SLA / zero availability guarantee**, slowest retrieval, highest retrieval cost |

- **Minimum storage duration** = the minimum number of days an object must remain before deletion without incurring an early-deletion charge — deleting sooner still bills as if it were kept the minimum duration.
- **Autoclass**: an automatic mode that transitions each object between storage tiers (e.g. Standard ↔ Nearline) based on actual access activity — a managed alternative to writing your own lifecycle rules, useful when you don't know your access pattern in advance.
- Availability/redundancy nuance: Standard supports multi-region/dual-region with ~99.99% availability; the other classes are typically ~99.9%; all classes share the same 11-nines annual durability figure.

## Buckets

- Globally unique, permanent name required at creation.
- Geography options: **region** (lowest latency, single location), **dual-region** (high availability + low latency across two specific regions), **multi-region** (highest availability across the largest area).
- Access control: **uniform** (bucket-level IAM applies uniformly to all objects) or **fine-grained** (per-object ACLs also possible).
- **Public access prevention** should generally stay **on** (blocking public exposure) unless the bucket is deliberately meant to serve public content — the console explicitly warns/confirms this given how common accidental public-bucket data exposure is.
- **Soft delete policy**: retains deleted objects for a recovery window.
- **Object versioning**: keeps prior versions when an object is overwritten — valuable protection against accidental overwrite/deletion or compromise (can always roll back to an earlier version).
- **Retention policies**: can enforce a minimum retention period at the bucket level.

## Objects

- Individual pieces of data (conceptually "blobs") stored inside a bucket — no limit on the number of objects per bucket.
- Cloud Storage uses a **flat namespace** (same as AWS S3) — "folders" (e.g. `notebooks/file.txt`) are a naming convention/UI simulation only; there is no real nested folder hierarchy underneath.
- Each object has both its **data** and attachable **metadata**.

## Object lifecycle management

Automates actions on objects based on defined rules, so you don't have to manage transitions manually:

- **Rule** = a set of **conditions** + an **action**. Conditions can match on object age, name prefix/suffix, number of newer versions present, and similar object metadata. Actions include: **set storage class** (e.g. move to Nearline after inactivity), **delete**, or **archive**.
- Example patterns: move objects older than 180 days to Coldline to cut cost; delete objects created before a cutoff date to free space; retain only the N most recent versions of a versioned object and delete older ones.
- **Deleted objects cannot be recovered** (absent a separate soft-delete/versioning policy) — apply rules carefully.
- Lifecycle rule changes **can take up to 24 hours to actually take effect** — don't expect immediate propagation when testing a new rule.
- Recommended practice: test lifecycle rules in a non-production bucket before applying broadly, and review/update policies periodically as usage patterns change.

## Access control options (four mechanisms)

1. **IAM** — standard IAM permissions, inherited hierarchically (org → folder → project → bucket) — the default/recommended approach for most cases.
2. **ACLs (Access Control Lists)** — the older, more granular per-user/per-group mechanism for bucket and object access; still supported but generally **not** the recommended default today.
3. **Signed URLs** — grant temporary, time-limited read/write access to a specific object **without requiring the requester to authenticate** — conceptually equivalent to AWS S3 pre-signed URLs. Generated via the `gcloud storage sign-url` command (using a service account you **impersonate**, requiring the **Service Account Token Creator** IAM role on that service account, plus the IAM Service Account Credentials API enabled). Useful for sharing temporary download/upload access to an otherwise-private object.
4. **Signed policy documents** — enable finer-grained control specifically over **uploads** (e.g. constraining allowed file size, content type, or expiration) beyond what a simple signed URL allows.

Practical gotcha observed hands-on: generating a signed URL failed repeatedly with "permission denied... fail to impersonate" until (a) the **Service Account Token Creator** role was attached to the calling user on the target service account, and (b) enough time passed for the IAM change to propagate — IAM permission changes are **not always instantaneous**, budget for a short propagation delay even though most IAM docs imply immediacy.

### Public bucket access

- Public access is blocked by default via an org-level **Public Access Prevention** setting — this exists specifically to guard against the extremely common mistake of accidentally exposing bucket contents to the internet.
- To make a bucket public: disable Public Access Prevention, then grant the **`allUsers`** principal the **Storage Object Viewer** role (for read-only public access to objects).
- Important limitation observed hands-on: **IAM conditions cannot be scoped down for the special `allUsers`/`allAuthenticatedUsers` principals** — you cannot use an IAM condition to restrict "public" access to only a subset of objects (e.g. only a `public/` prefix); if you need object-level-scoped public access, you have to fall back to legacy **ACLs** instead of IAM conditions.

## Object versioning

- When enabled, every overwrite of an object creates a new **immutable version** rather than mutating in place — the previous version becomes a "non-current" version, retained in the same bucket/storage class by default.
- Each version has a **generation** number (tracks the object's own version) and a **metageneration** number (tracks changes to that version's metadata specifically).
- Without lifecycle rules, non-current versions accumulate **without limit** — pairing versioning with an **object lifecycle rule** (e.g. cap the number of retained non-current versions per object, or expire non-current versions after N days) is the recommended way to keep storage costs under control.
- **Restoring** a prior version promotes it back to the live/current version — this is presented in the console as a simple "restore" action once versioning is enabled and multiple versions exist.

## Storage Transfer Service

- A managed service for importing data **into** Cloud Storage from other cloud providers (e.g. AWS S3) or on-premises storage, or for moving data **between** Cloud Storage buckets (including cross-region replication use cases).
- Supports one-time or recurring/scheduled transfers, with filtering by file creation date, filename patterns, and time-of-day windows.
- Can optionally delete source objects after a successful transfer, or delete destination objects that no longer have a corresponding source object (keeping destination in sync with source).
- **Transfer Appliance**: a physical, shippable storage device for **offline bulk data migration** — the answer when the dataset is too large (or the network too slow/expensive) to move online in a reasonable time; you load data onto the appliance, ship it to Google, and it gets uploaded into Cloud Storage on Google's side.

## Encryption options

All Cloud Storage data is encrypted at rest **by default**, with no setup required. Beyond that default, there are two opt-in levels of control:

- **CMEK (customer-managed encryption keys)** — keys live in **Cloud KMS**; you control rotation policy and get extra encryption/decryption audit logging. Google still holds the root of trust.
- **CSEK (customer-supplied encryption keys)** — you supply and hold the key yourself; Google is no longer the root of trust. More control, but also more risk: **if you lose the key, Google cannot recover your data.**
- These aren't all-or-nothing — mix default encryption for most workloads with CMEK/CSEK only on the specific buckets that need it.

## Choosing a storage class and lifecycle plan

Class selection follows access frequency directly, and the minimum storage durations are the trap:

| Access pattern | Class | Minimum duration |
|---|---|---|
| Frequent / active | Standard | none |
| ~Monthly (backups, recent archives) | Nearline | 30 days |
| ~Quarterly (DR backups, "read a few times a year") | Coldline | 90 days |
| ~Yearly or less (compliance retention, 7–11 year records) | Archive | 365 days |

"Disaster-recovery backups read about once every three months" → **Coldline**. "Regulatory records kept 11 years, almost never read, slow retrieval acceptable" → **Archive**. Deleting an object before its class's minimum duration still bills the full minimum, which is why moving short-lived data to Archive can cost *more*.

Typical multi-stage lifecycle answers chain conditions on **age**:

- Frequently read for 30–45 days, then rarely: Standard → Nearline (or Coldline) at 30/45 days.
- Long compliance retention: Standard → Nearline (30d) → Coldline (365d) → Archive → delete at the retention limit.
- Versioned buckets: a rule with `isLive: false` / "noncurrent" conditions transitions or expires **only non-current versions** (e.g. move noncurrent versions to Nearline after 30 days), leaving the live object untouched — that's the mechanism for controlling version sprawl.

Lifecycle rules combine conditions (age, creation date, `numNewerVersions`, storage class, prefix/suffix, live vs. noncurrent) with an action (`SetStorageClass`, `Delete`, `AbortIncompleteMultipartUpload`). Remember changes can take up to 24 hours to take effect, and that **Autoclass** is the hands-off alternative when access patterns are unknown.

## Granting access — which role, which mechanism

- Handing bucket-and-object administration to colleagues → **`roles/storage.admin`** (Storage Admin). See [[30-Predefined-IAM-Role-Reference]] for the full object-role ladder (`objectViewer` / `objectCreator` / `objectAdmin` / `admin`).
- Sharing one sensitive object with an **external party who has no Google account**, expiring automatically → a **signed URL** with the desired lifetime (`gcloud storage sign-url --duration=4h`). It is more secure and fewer steps than making the object public, and it beats creating a temporary account.
- Constraining an **upload** (content type, size, expiry) → a **signed policy document**.
- Standing access for Google identities → **IAM**, bound at bucket level when the scenario names one bucket.

## Exam-relevant takeaways

- Know the four storage classes plus their **minimum storage duration** (0 / 30 / 90 / 365 days) — a frequently tested detail per the course.
- Archive storage has **no SLA/availability guarantee** — the tradeoff for its rock-bottom cost.
- Autoclass = automatic tier transitions based on access; Object Lifecycle Management = manual rule-based transitions/deletion — know both exist and the difference between them.
- Cloud Storage uses a flat namespace; "folders" are cosmetic only, same as AWS S3 — a likely cross-provider comparison point.
- Public access prevention should default to on; deliberately turning it off is a distinct, security-relevant configuration choice.
- Lifecycle rule changes take up to 24 hours to propagate — don't expect real-time effect.
- Know all four bucket access mechanisms (IAM, ACLs, signed URLs, signed policy documents) and when each applies — signed URLs/policy documents are for temporary, unauthenticated access; IAM/ACLs are for standing access control.
- IAM conditions cannot scope down `allUsers`/`allAuthenticatedUsers` — a genuine limitation, not a configuration mistake, if you need object-level public access restrictions.
- Object versioning + lifecycle rules together = the standard pattern for retaining history without unbounded storage growth.
- Storage Transfer Service = the managed tool for both cross-cloud/on-premises ingestion and cross-region/bucket-to-bucket replication; **Transfer Appliance** is the offline/physical-shipping option for very large datasets.
- Encryption is on by default; CMEK (Google keeps root of trust, you control rotation) vs. CSEK (you hold the key, more risk) is the exam-relevant distinction if a question asks about extra encryption control.

- Map access frequency to class: monthly → Nearline (30d min), quarterly → **Coldline** (90d min), yearly/compliance → **Archive** (365d min). Early deletion still bills the full minimum.
- Multi-stage lifecycle chains on object **age** are the standard cost answer; `numNewerVersions`/noncurrent conditions target only non-live versions in a versioned bucket.
- Handing over bucket administration → `roles/storage.admin`. Sharing one object with a non-Google external party, auto-expiring → a **signed URL**.

See also: [[13-Block-Storage]], [[12-BigQuery-Firebase-PubSub]]
