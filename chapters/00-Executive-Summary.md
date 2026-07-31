---
tags:
  - gcp-ace
  - executive-summary
video-timestamp: "00:00:00 - 11:29:34"
related:
  - "[[01-Course-and-Exam-Overview]]"
  - "[[mindmap-gcp-ace]]"
---

# Executive Summary — GCP Associate Cloud Engineer (ACE) Knowledge Hub

This hub distills an ~11.5-hour ACE prep course into linked chapter notes, cheatsheets, a mindmap, an Anki deck, and a practice quiz — extended with four additional chapters (26–29) built from official Google Cloud documentation and product overviews covering topics the source course touched only briefly or not at all. Use this page as the entry point and navigation map.

## What the ACE exam actually tests

The Associate Cloud Engineer certification validates the ability to **deploy applications, monitor operations, and manage enterprise solutions** on Google Cloud — it's operationally focused (console/CLI proficiency, day-to-day resource management) rather than deep architectural design (that's the Professional Cloud Architect exam's territory). Expect scenario-based multiple choice questions that test practical judgment: which service fits a use case, which configuration option is correct, which command accomplishes a task. See [[01-Course-and-Exam-Overview]].

## The governance and access layer

Everything in GCP sits under an **organization → folder → project** hierarchy, with policies and constraints inheriting downward ([[02-Resource-Hierarchy]]). Access is controlled through **IAM**: principals (users, groups, service accounts) are granted **roles** (bundles of permissions) at some level of that hierarchy, optionally narrowed with **IAM conditions** ([[03-IAM-Fundamentals]]). Programmatic/non-human access uses **service accounts**, which behave as both an identity and a resource simultaneously ([[05-Service-Accounts]]). Newer identity work extends into **Cloud Identity** for SSO/device management/directory federation, and the exam-relevant IAM-vs-ACL comparison shows IAM as the modern default and ACLs as legacy ([[25-Cloud-Identity-and-IAM-Operations]]). Every API a project uses is gated by **enablement and quotas**, which are themselves governable and increasable resources ([[04-APIs-and-Quotas]]). **Billing** ties budgets, alerts, and export mechanisms (BigQuery billing export, budgets/alerts) to this same hierarchy ([[06-Billing]]). You interact with all of it through the **console, Cloud Shell, gcloud CLI, client libraries, and Terraform** ([[07-GCP-Interfaces]], [[21-Infrastructure-as-Code]]).

## Compute: from fully managed to fully manual

GCP's compute spectrum runs from **App Engine** (PaaS — Standard vs. Flexible environments, near-zero infrastructure management, [[08-App-Engine]]), through **Cloud Run and Cloud Functions** (serverless containers/FaaS, [[09-Cloud-Run-and-Functions]]), to **Google Kubernetes Engine** (Autopilot vs. Standard mode, [[18-GKE-Fundamentals]], with general Kubernetes concepts covered independently in [[19-Kubernetes-Core-Concepts]]), down to **Compute Engine VMs** with full manual control ([[14-Compute-Engine-VM-Config]]). Operational VM concerns — access methods (SSH/OS Login/RDP), disk lifecycle, snapshots — get their own deep dive in [[22-Compute-Access-and-Disk-Management]]. Scaling and resilience at the VM layer come from **instance templates and managed instance groups** with health checks and autoscaling ([[15-Instance-Templates-and-Groups]]), fronted by **Cloud Load Balancing** (Application vs. Network, regional vs. global, [[16-Load-Balancing]]). **VM Manager** (Patch + OS Inventory + OS Policies) handles fleet-wide OS compliance ([[17-VM-Manager]]).

**Choosing where to run a workload** comes down to a handful of practical questions rather than a single "best" service: how much control over the underlying OS/kernel/networking do you need (full control → Compute Engine; specific OS or non-HTTP network protocols → GKE; HTTP(S)/WebSocket containers you don't want to manage → Cloud Run; a complete web app where Google should handle scaling end-to-end → App Engine; a single function reacting to an event like a Pub/Sub message or Cloud Storage upload → Cloud Functions); how big and specialized is the team (small teams focused purely on code lean serverless — Cloud Run/App Engine/Cloud Functions; larger teams with their own CI/CD, security, and ops processes get more value from Compute Engine or GKE's flexibility); and which billing model fits (Compute Engine/GKE bill for provisioned resources regardless of usage, with sustained/committed-use discounts available; Cloud Run, App Engine, and Cloud Functions bill per request/execution, i.e. pure pay-as-you-go). None of these choices are permanent — workloads commonly migrate from one compute option to another as requirements change.

## Data and storage

Structured/relational needs map to **Cloud SQL, Spanner, AlloyDB**, and document/NoSQL needs to **Firestore and Bigtable** — each with a distinct consistency/scale/cost profile ([[10-Managed-Databases]], [[11-AlloyDB-Bigtable-FileStorage]]). Analytics-scale querying lives in **BigQuery**, real-time app backends often use **Firebase**, and decoupled messaging runs through **Pub/Sub** ([[12-BigQuery-Firebase-PubSub]]). Block-level VM storage splits between the newer **Hyperdisk** family and the tiered **Persistent Disk** family, zonal vs. regional ([[13-Block-Storage]]). Object storage is **Cloud Storage**, with four storage classes (Standard/Nearline/Coldline/Archive) gated by minimum-duration rules, plus access-control layers (IAM, ACLs, signed URLs, signed policy documents), versioning, and lifecycle management ([[23-Cloud-Storage]]).

## Networking

Resources launch into **subnets** (never directly into a VPC), with public vs. private access being a matter of whether a resource gets an external IP rather than a distinct subnet type. **Cloud NAT** provides managed outbound access for private resources; **Cloud VPN** (HA vs. Classic) and **Cloud Interconnect** provide hybrid connectivity; **Cloud DNS** manages records; **firewall rules/policies** (organization → folder → VPC hierarchy, now branded Cloud NGFW) gate traffic by tags, IP, or service account; **VPC Peering** connects VPCs privately without public IPs ([[20-VPC-Networking]]). All of this feeds into how load balancers and GKE ingress are wired up ([[16-Load-Balancing]], [[18-GKE-Fundamentals]]).

## Operations and infrastructure-as-code

**Cloud Monitoring** (metrics, alerting policies, notification channels) and **Cloud Logging** (audit logs — Admin Activity, Data Access, System Event, Policy Denied — plus Log Router and Log Analytics/BigQuery integration) form the observability backbone, rounded out by Error Reporting, Trace, and Profiler under the broader Operations Suite umbrella, and unified on individual VMs by the **Ops Agent** ([[24-Cloud-Operations-Suite]]). For provisioning, Google is actively steering the ecosystem away from its own legacy **Cloud Deployment Manager** toward **Terraform** as the practical standard, with **Cloud Foundation Toolkit** providing curated templates and **Config Connector** offering a Kubernetes-native alternative ([[21-Infrastructure-as-Code]]).

## Extended topics (chapters 26–29)

Four additional chapters round out areas the source course covered lightly: **data analytics and ETL pipeline services** — Dataflow, Dataproc, Data Fusion, Dataprep, Cloud Composer, Datastream, BigQuery Data Transfer Service, Data Catalog, and Cloud DLP ([[26-Data-Analytics-and-ETL-Services]]); **advanced networking and connectivity** — Cloud Router, Cloud IAP TCP forwarding, Traffic Director, Service Directory, Network Intelligence Center, VPC Flow Logs, and private-access patterns for serverless workloads ([[27-Advanced-Networking-and-Connectivity]]); **compute hardening and specialized instances** — Shielded VM, sole-tenant nodes, Cloud GPUs, the Cloud SQL Auth Proxy, MySQL binary logs, and Cloud Storage Bucket Lock ([[28-Compute-Hardening-and-Specialized-Instances]]); and **specialized platform services** — Anthos fleets, Workflows, Contact Center AI, Vertex Forecast, and Memorystore ([[29-Specialized-Platform-Services]]).

## How to use this hub

Start with [[01-Course-and-Exam-Overview]] for exam logistics, then work outward along the links in each chapter's "See also" footer. The [[mindmap-gcp-ace]] gives a visual map of how domains connect; the cheatsheet notes (IAM roles, billing, resource hierarchy, compute/database/storage comparisons, networking, Kubernetes) are built for last-minute review; the Anki deck drills recall; the practice quiz simulates exam-style scenario questions.
