---
tags:
  - gcp-ace
  - security
  - governance
  - secrets
  - encryption
video-timestamp: "external-reference"
related:
  - "[[03-IAM-Fundamentals]]"
  - "[[18-GKE-Fundamentals]]"
  - "[[24-Cloud-Operations-Suite]]"
  - "[[27-Advanced-Networking-and-Connectivity]]"
sources:
  - "https://cloud.google.com/secret-manager/docs"
  - "https://cloud.google.com/kms/docs"
  - "https://cloud.google.com/security-command-center/docs"
  - "https://cloud.google.com/vpc-service-controls/docs"
  - "https://cloud.google.com/binary-authorization/docs"
  - "https://cloud.google.com/policy-intelligence/docs"
---

# Chapter 33 — Security & Governance Services

The platform-level security services that sit alongside IAM: secret storage, key management, perimeter controls, supply-chain enforcement, findings aggregation, and the recommendation tooling that keeps IAM from drifting.

## Secret Manager — the answer for API keys, passwords and tokens

Secret Manager is Google Cloud's managed store for sensitive configuration values. It is the correct answer whenever a scenario describes an application needing database passwords, API keys, or tokens — as opposed to Kubernetes `Secret` objects (cluster-scoped, base64-encoded by default), environment variables baked into an image, or values checked into source control, all of which are the standard wrong answers.

- Secrets are **versioned**: each write creates a new version, versions can be disabled/destroyed, and applications can pin to a specific version or reference `latest`.
- Access is governed by IAM — typically `roles/secretmanager.secretAccessor` on the specific secret, granted to the workload's service account. This is a per-secret grant, so least privilege is expressible at the individual-secret level.
- Encrypted at rest by default; supports **CMEK** for organizations that need to control the key.
- Supports **rotation schedules** (a notification cadence prompting rotation) and Pub/Sub notifications on secret events; every access is recorded in Cloud Audit Logs, which is what makes it auditable in a way that environment variables are not.
- Integrates directly with Cloud Run, Cloud Functions, GKE, and Compute Engine — secrets can be mounted as volumes or injected as environment variables at deploy time rather than fetched in application code.

## Cloud KMS, CMEK and CSEK

Everything in Google Cloud is encrypted at rest by default with Google-managed keys, and encrypted in transit — no configuration required. That default is the correct answer to "which feature ensures data is encrypted at rest and in transit by default." The two opt-in levels above it:

- **CMEK (customer-managed encryption keys)** — keys live in **Cloud KMS**; you control the key ring, rotation period, and destruction, and you get separate audit logging of encrypt/decrypt operations. Google still operates the root of trust. Supported by Cloud Storage, BigQuery, Compute Engine disks, Cloud SQL, Bigtable, Pub/Sub, Composer, Secret Manager and more.
- **CSEK (customer-supplied encryption keys)** — you generate and hold the key material yourself and supply it with each request. Maximum control, maximum risk: **lose the key and Google cannot recover the data.**

Cloud KMS itself organizes keys as **key rings** (a regional grouping) containing **crypto keys**, each with rotating **key versions**. Cloud HSM and Cloud External Key Manager (EKM) are the hardware-backed and external-key variants.

## VPC Service Controls — an API-level perimeter

Firewall rules control traffic between VMs at the network layer. **VPC Service Controls** operate one layer up: they define a **service perimeter** around Google-managed services (Cloud Storage, BigQuery, Bigtable, and others) that restricts which API calls can cross the boundary, primarily to prevent **data exfiltration**.

- The classic scenario: "only a narrowly defined set of Google-managed services in this project may exchange data with each other, and nothing outside the perimeter — including external networks — may reach them." Firewall rules and Shared VPC can't express that, because the data path is the service's public API, not a VM-to-VM network path.
- **Access levels** (via Access Context Manager) can permit specific identities/IP ranges/device postures to reach into the perimeter; **perimeter bridges** allow controlled communication between two perimeters.
- Complementary to IAM, not a replacement: IAM answers *who may call the API*, VPC Service Controls answers *from where the call may originate*. A scenario that needs both usually names both.

## Binary Authorization — supply-chain enforcement for containers

Binary Authorization is a deploy-time control for GKE, Cloud Run, and Anthos that **blocks container images that don't meet policy** from being deployed.

- Policy can require that images are signed by trusted **attestors** (e.g. "this image passed our vulnerability scan and CI pipeline"), and/or restrict deployment to images from **specific registries** — which is the mechanism for "pods may only pull images from our organization's registry."
- Runs as an admission controller: non-compliant deployments are rejected rather than merely flagged. A **dry-run** mode logs violations without blocking, for rollout.
- Pairs naturally with **Artifact Analysis / vulnerability scanning** in Artifact Registry, which produces the findings an attestor can be based on.

## GKE-specific hardening controls

- **Workload Identity** — binds a Kubernetes ServiceAccount to a Google service account so pods obtain short-lived Google credentials automatically. **This is the recommended, most secure way for a GKE workload to access Google Cloud APIs** (Cloud Storage, Pub/Sub, etc.), because it removes exported service-account key files entirely. The standard wrong answers are mounting a JSON key as a Kubernetes Secret or relying on the node's default service account, which grants the same permissions to every pod on the node.
- **Workload Identity Federation** is the related-but-distinct feature for workloads running **outside** Google Cloud (another cloud, on-prem CI): it lets an external identity provider's tokens be exchanged for short-lived Google credentials, again avoiding long-lived exported keys.
- **GKE Sandbox (gVisor)** — runs pods inside a user-space kernel so a compromised container can't reach the host kernel. The answer for **multi-tenant clusters running untrusted customer code**. Requires a dedicated node pool with sandboxing enabled, and pods opt in via `runtimeClassName: gvisor`.
- **Private clusters** — nodes get only internal IPs; the control plane gets a private endpoint. Combine with **authorized networks** (an allowlist of source CIDR ranges permitted to reach the control-plane endpoint) to restrict administrative access, and with Cloud NAT or Private Google Access for outbound needs.
- **Shielded GKE nodes** apply the Shielded VM protections from [[28-Compute-Hardening-and-Specialized-Instances]] to cluster nodes.
- **Network Policy** restricts pod-to-pod traffic inside the cluster (default is allow-all) — the in-cluster complement to VPC firewall rules.
- **Service mesh mTLS** (Anthos Service Mesh / Istio, control plane via Traffic Director — see [[27-Advanced-Networking-and-Connectivity]]) is the standard answer for "encrypt traffic *between application tiers* running on GKE," since it provides mutual TLS transparently without changing application code.

## Security Command Center — findings aggregation

Security Command Center (SCC) is the central risk dashboard: it inventories assets, detects misconfigurations and vulnerabilities, and surfaces threat findings across an organization.

- Consolidates findings from **Security Health Analytics** (misconfiguration scanning — public buckets, over-permissive firewall rules, missing logging), **Event Threat Detection** (anomalous IAM grants, suspicious logins, crypto-mining signals), **Web Security Scanner**, and integrations such as Shielded VM integrity monitoring and Cloud Armor telemetry.
- Standard vs. Premium/Enterprise tiers gate which detectors and compliance reports are available.
- In scenario questions it is the answer for **"detect unusual access patterns / centrally see security findings across projects,"** usually paired with Cloud Audit Logs for the "who did what" record.

## Policy Intelligence — keeping IAM honest over time

A family of tools built on the same recommendation engine as Active Assist ([[24-Cloud-Operations-Suite]]):

- **IAM Recommender** — analyses 90 days of actual usage and recommends removing unused roles/permissions and downgrading over-broad grants. The answer for "run quarterly access reviews" and "identify unused service accounts / excess permissions."
- **Policy Troubleshooter** — explains *why* a specific principal can or cannot perform a specific action on a specific resource, walking the inherited bindings and conditions.
- **Policy Analyzer** — answers "who can access this resource?" and "what can this principal access?" across the hierarchy, using Cloud Asset Inventory data.
- **Policy Simulator** — replays recent access against a proposed policy change to show what would break before you apply it.
- **Organization Policy constraints** (see [[02-Resource-Hierarchy]]) remain the preventive layer: `constraints/compute.vmExternalIpAccess` (no external IPs), `constraints/gcp.resourceLocations` (data residency), `constraints/compute.trustedImageProjects` (approved images only), `constraints/compute.requireShieldedVm`, `constraints/iam.disableServiceAccountKeyCreation`, and `constraints/iam.allowedPolicyMemberDomains`.

## Cloud DLP and data classification

Covered in [[26-Data-Analytics-and-ETL-Services]] — Cloud DLP discovers and classifies sensitive data and de-identifies it (masking, redaction, replacement, **tokenization** which is reversible, bucketing, date shifting). Referenced here because "find and protect PII" questions often pair DLP with Data Catalog tagging and SCC visibility.

## Exam-relevant takeaways

- **Secret Manager** is the answer for application secrets — versioned, IAM-controlled per secret, audit-logged. Kubernetes Secrets, env vars, and config files in source control are the distractors.
- Encryption at rest and in transit is **on by default with Google-managed keys**; CMEK adds your control over rotation via Cloud KMS, CSEK moves the root of trust (and the loss risk) to you.
- **VPC Service Controls** restrict *which Google APIs can talk to what, from where* — a data-exfiltration perimeter, not a network firewall. Reach for it when the boundary is at the service/API level.
- **Binary Authorization** blocks unapproved container images at deploy time — the mechanism for "only images from our registry" or "only images that passed our pipeline."
- **Workload Identity** (in-cluster, GKE→Google APIs) and **Workload Identity Federation** (external workloads→Google APIs) both exist to eliminate exported service-account keys — know which applies to which side of the boundary.
- **GKE Sandbox/gVisor** is the untrusted-multi-tenant-code answer; **private clusters + authorized networks** is the restrict-control-plane-access answer; **Network Policy** is the pod-to-pod firewall.
- **Security Command Center** aggregates findings and detects anomalous behaviour; **Cloud Audit Logs** provide the immutable who-did-what record. Compliance scenarios usually want both.
- **IAM Recommender** drives periodic access reviews and unused-permission cleanup; **Policy Troubleshooter/Analyzer** answer "why does this access work" and "who can reach this resource."

See also: [[03-IAM-Fundamentals]], [[30-Predefined-IAM-Role-Reference]], [[18-GKE-Fundamentals]], [[24-Cloud-Operations-Suite]]
