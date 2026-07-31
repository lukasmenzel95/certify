---
tags:
  - gcp-ace
  - compute-engine
  - security
  - cloud-sql
  - cloud-storage
video-timestamp: "external-reference"
related:
  - "[[14-Compute-Engine-VM-Config]]"
  - "[[23-Cloud-Storage]]"
  - "[[00-Executive-Summary]]"
sources:
  - "https://cloud.google.com/compute/shielded-vm/docs/shielded-vm"
  - "https://cloud.google.com/compute/docs/nodes/sole-tenant-nodes"
  - "https://cloud.google.com/gpu"
  - "https://cloud.google.com/sql/docs/mysql/sql-proxy"
  - "https://cloud.google.com/storage/docs/bucket-lock"
---

# Chapter 28 — Compute Hardening & Specialized Instances

Extends [[14-Compute-Engine-VM-Config]] and [[23-Cloud-Storage]] with security-hardening options for VMs, dedicated-hardware tenancy, GPU acceleration, a secure Cloud SQL connection pattern, and immutable-storage compliance controls.

## Shielded VM — verifiable boot integrity

Shielded VM is a Compute Engine option that gives you cryptographic assurance your instance hasn't been compromised by boot- or kernel-level malware/rootkits, built on a **triple-shield architecture**:

- **Secure Boot**: Compute Engine VMs run Google-signed UEFI firmware. On every boot, the firmware checks the digital signature of each boot component (firmware drivers, bootloader, kernel) against a store of approved keys; anything unsigned or improperly signed is refused, halting the boot with a logged security-violation entry.
- **Virtual Trusted Platform Module (vTPM)**: a per-instance virtualized security chip compatible with the TPM 2.0 spec, used to generate/store cryptographic keys and to perform **Measured Boot** — hashing each boot component as it loads and chaining those hashes into an **integrity policy baseline** on first boot.
- **Integrity monitoring**: compares the measurements from the most recent boot against the integrity policy baseline and reports pass/fail for the early-boot and late-boot phases, surfacing alerts through Cloud Logging and Security Command Center so an unexpected mismatch (vs. an expected one, like a routine system update) can be investigated.

Shielded VM also supports BitLocker on Windows boot/data disks (vTPM-backed on boot disks, meaning a boot-disk snapshot restored elsewhere can't be decrypted without the recovery key), uses IAM permissions/roles (`compute.instances.updateShieldedInstanceConfig`, `setShieldedInstanceIntegrityPolicy`, `getShieldedInstanceIdentity`) to gate who can change its settings, and can be mandated org-wide via the `constraints/compute.requireShieldedVm` organization policy. It is not available on bare-metal instances.

**Shielded VM is on every VM by default at no cost** — it's the baseline. **Confidential VM** is the next step up: it encrypts data **while it's actively in use** (in memory, during processing), not just at rest/in transit — the answer whenever a scenario specifically calls out protecting data *during computation* (e.g. regulated workloads processing sensitive data in memory).

## Sole-Tenant Nodes — dedicated physical hardware

Sole-tenant nodes give you a physical Compute Engine server dedicated entirely to your project's VMs — no other customer's workloads share the underlying hardware. This matters for workloads with **per-core/per-socket licensing** (e.g., certain commercial software licensed by physical CPU), or compliance/regulatory requirements around physical co-tenancy and hardware isolation.

Node affinity/anti-affinity labels let you control which sole-tenant node a VM lands on (or is kept apart from), and sole-tenant nodes support their own host-maintenance policies, giving you more control over when and how maintenance events happen on that dedicated hardware compared to standard multi-tenant VMs.

## Cloud GPUs — hardware acceleration for compute-intensive workloads

Compute Engine offers a range of GPU types (T4, L4, P4, V100, A100, H100, H200, and others) attachable to VM instances — up to 8 GPUs per instance — billed per second so you only pay while actively using them. GPUs are used to accelerate machine learning training/inference, scientific/HPC computing, and 3D visualization, and the same GPU hardware is also usable inside **GKE nodes**, **Dataproc** cluster workers (for accelerated Spark/ML jobs), and **Dataflow** jobs (for GPU-accelerated pipeline stages) — a useful cross-reference back to [[26-Data-Analytics-and-ETL-Services]].

## Cloud SQL Auth Proxy — secure local connector to Cloud SQL

The Cloud SQL Auth Proxy is a lightweight client you run alongside your application that gives it a secure, authorized connection to a Cloud SQL instance without needing to manage SSL certificates or maintain authorized-network IP allowlists.

- **Encryption**: automatically wraps traffic in TLS 1.3 between the proxy and Cloud SQL.
- **Authorization**: relies on IAM instead of static IP allowlisting — a service account (or user) needs the `cloudsql.instances.connect` permission, bundled into the predefined **Cloud SQL Client**, **Cloud SQL Editor**, or **Cloud SQL Admin** roles.
- **Ephemeral certificates**: on first connection it calls the Cloud SQL Admin API for a short-lived SSL certificate (expires in about an hour) and transparently refreshes it before expiry.
- **Network requirements**: needs outbound (egress) access on TCP port 443 (to reach the Cloud SQL Admin API) and port 3307 (to reach the instance itself).
- **Limitations**: doesn't provide connection pooling itself (pair it with an app-level pool), can't be combined with context-aware access when using IAM database authentication, and the connection between your application and the local proxy process is unencrypted — so best practice is running the proxy on the same machine/host as the application.
- For containerized/GKE workloads, the **Cloud SQL Proxy Operator** automates injecting a proxy sidecar container into the right workloads via a custom `AuthProxyWorkload` resource.
- You can enforce proxy-only access (rejecting direct database connections) using the `ConnectorEnforcement` setting on the instance.

## Binary logs in Cloud SQL for MySQL — point-in-time recovery and replication

Binary logs (binlogs) record every data-modifying statement (INSERT/UPDATE/DELETE) executed against a MySQL instance. They underpin three practical use cases: **point-in-time recovery** (replay changes up to just before a bad statement), **replication troubleshooting** (diagnosing consistency drift between primary and replicas), and **auditing/forensic analysis** (reconstructing what changed and when). Because binlogs are stored in binary format, they need to be decoded with a tool before they're human-readable — `mysqlbinlog` (the native MySQL utility, which can output raw SQL-like statements for a given time range) and third-party tools that convert binlog events into directly executable SQL are the common options for extracting readable statements.

## Bucket Lock — immutable object storage for compliance

Bucket Lock lets you attach a **retention policy** to a Cloud Storage bucket specifying a minimum age objects must reach before they can be deleted or overwritten — applied retroactively to existing objects and going forward to new ones. Attempting to delete/replace an object before it satisfies the retention period fails with a `403 retentionPolicyNotMet` error.

- You can **lock** the retention policy, which is irreversible: once locked, the retention period can only be increased, never reduced or removed, and the bucket itself can't be deleted until every object in it has satisfied the retention period. Locking a bucket automatically places a project lien blocking `projects.delete` until someone with the right permission explicitly removes the lien.
- Retention periods are defined in seconds internally (console/CLI let you specify days/weeks/months/years for convenience), with a maximum of about 100 years.
- Distinct from **Object Retention Lock** (per-object retention configuration rather than bucket-wide) and **object holds** (indefinite holds that block deletion until explicitly released, independent of any retention period).
- Commonly paired with **Detailed audit logging mode** to satisfy regulatory retention requirements such as FINRA, SEC, CFTC, or healthcare-record retention rules — this is the standard "how do I make data in Cloud Storage tamper-proof for compliance" answer.

## Exam-relevant takeaways

- Shielded VM's three components — Secure Boot, vTPM/Measured Boot, Integrity Monitoring — are individually testable; know Secure Boot blocks unsigned boot components, while Integrity Monitoring only alerts after the fact by comparing to a baseline.
- Sole-tenant nodes = dedicated physical hardware, chosen for per-core licensing compliance or hardware-isolation requirements — not a performance feature by itself.
- GPUs attach to Compute Engine VMs (up to 8 per instance, per-second billing) and are also usable inside GKE, Dataproc, and Dataflow.
- Cloud SQL Auth Proxy trades authorized-network IP management for IAM-based authorization plus automatic TLS and ephemeral certs — remember the 443/3307 egress requirement and that it has no built-in connection pooling.
- Binary logs enable MySQL point-in-time recovery and replication diagnostics — conceptually similar to a transaction log in other RDBMS systems.
- Bucket Lock's retention-policy lock is a one-way door: you can raise the retention period afterward but never lower or remove it, and locking triggers a project lien.

See also: [[14-Compute-Engine-VM-Config]], [[23-Cloud-Storage]], [[00-Executive-Summary]]
