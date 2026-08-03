---
tags:
  - gcp-ace
  - compute-engine
  - vm
  - iaas
video-timestamp: "04:59:28 - 05:08:00"
related:
  - "[[13-Block-Storage]]"
  - "[[cheatsheet-compute-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/what-compute-engine-use-cases-security-pricing-and-more"
---

# Chapter 14 — Compute Engine: VM Creation Walkthrough

Console walkthrough of the "Create Instance" flow, highlighting exam-relevant options along the way.

## The broader compute options landscape

Before the VM walkthrough, the course surveys where Compute Engine sits among GCP's compute choices:

- **Compute Engine** — VMs; the primary/traditional IaaS compute option.
- **Bare metal** — full control over physical hardware, install any hypervisor/virtualization layer yourself; used for very low-latency requirements.
- **App Engine** — PaaS; fully managed, highly scalable, no infrastructure management (see [[08-App-Engine]]).
- **Cloud GPUs** — attach GPUs to workloads for ML, scientific computing, 3D visualization.
- **GKE** — managed Kubernetes (see [[18-GKE-Fundamentals]]).
- **Sole-tenant nodes** — dedicated (not shared/multi-tenant) physical hardware, needed for compliance requirements, bring-your-own-license scenarios, or contractual isolation requirements.
- **Cloud Functions** — FaaS, serverless single-purpose functions responding to events (see [[09-Cloud-Run-and-Functions]]).
- **Cloud Run** — serverless containers (also [[09-Cloud-Run-and-Functions]]).
- **VMware Engine** — migrate/run VMware workloads natively on GCP.
- **Migrate for Compute Engine** (formerly Velostrata) — migrates servers/VMs from on-premises or another cloud into Compute Engine.
- **Preemptible / Spot VMs** — affordable, short-lived, interruptible instances for batch/fault-tolerant workloads (see Pricing model below).
- **Shielded VM** — hardened VM configuration (ties to Secure Boot, below).

## Naming & region/zone

- VM names must be **lowercase with hyphens**.
- Region/zone is **fixed at launch** and cannot be changed afterward — moving to another region requires creating a new machine (true across virtually all cloud providers, since it's physical hardware location).

## Machine series/types

- **N1** = older/first-generation machine family. **E2** = current general recommendation for standard workloads.
- **Shared-core** machine types (e.g. E2 micro) share physical cores with other tenants — cheapest tier, smallest sizing.
- The console shows a **live equivalent command** (CLI / REST / Terraform) as you configure the instance — handy for capturing infrastructure-as-code without writing it by hand.

**The four machine families, at a glance** (a clean way to match a scenario to the right pick):

| Family | Optimized for | Typical use cases |
|---|---|---|
| **General-purpose** | Balanced price/performance | Web/app serving, databases, dev environments, microservices |
| **Memory-optimized** | Very high memory-to-CPU ratio | In-memory analytics, large in-memory DBs (e.g. SAP HANA) |
| **Compute-optimized** | Very high per-core performance | HPC, EDA, gaming servers, video transcoding, single-threaded apps |
| **Accelerator-optimized** | Attached GPUs/TPUs | ML training/inference, massively parallel/HPC workloads |

### Custom machine types

Alongside the predefined machine types (E2, N2, N2D, C2, C3, M-series, etc.), Compute Engine lets you define a **custom machine type**: you pick the exact vCPU count and memory amount instead of choosing from a fixed predefined shape. This matters when a workload's real requirement sits awkwardly between two predefined sizes — for example needing far more memory per vCPU than any standard shape offers, without paying for vCPUs (or memory) you don't need.

- Custom machine types are available on the **E2, N2, N2D, and N1** families (not on every family — the compute-optimized and memory-optimized families are generally fixed-shape only).
- **Extended memory** is a related option: you can push memory well beyond what a family's standard ratio would allow, at an extra per-GB cost, for memory-hungry workloads (e.g. large in-memory caches or JVM-heavy applications) that don't need the CPU to scale proportionally.
- Cost is computed from the specific vCPU/memory combination chosen, rather than snapping to a predefined SKU price — so a custom shape can be cheaper than "rounding up" to the next predefined machine type when your real requirement falls between two standard sizes.
- Configurable at instance creation, or when editing the machine type of an existing (stopped) instance — the same custom-shape picker appears in both the console's machine type selector and via `gcloud compute instances create --custom-cpu --custom-memory`.

## OS & storage

- Default OS image e.g. Debian 12; alternatives include CentOS (RHEL-based) and Ubuntu — pick based on familiarity/ecosystem needs.
- Can bring custom images, add additional disks, or deploy directly from a **Container-Optimized OS** image if you just want to run a container inside the VM (GCP's equivalent of AWS's container-optimized AMIs).

## Data protection

- Backup options: scheduled snapshots or no backups.
- Regional replication options exist for recovering from a zone failure.
- **Live migration**: when Google needs to do host maintenance (hardware/software updates), your VM is **transparently moved to another host in the same zone** instead of being rebooted — the default behavior, no action needed on your part.

## Networking

- Checkboxes to allow HTTP/HTTPS traffic add the relevant **network tags**, which open the corresponding firewall ports.
- **IP forwarding** option — relevant for scenarios like running a bastion/NAT-style instance that needs to forward traffic on behalf of other machines.
- **VM Tier 1 networking performance** is a paid, opt-in feature only available on machine types that support it.

## Observability

- **Ops Agent** for monitoring/logging is enabled by default when creating an instance — no real reason to disable it.

## Security

- **Service account** attached to the VM controls what it's permitted to do (ties back to [[05-Service-Accounts]]) — default access or custom scoping available.
- **Secure Boot** protects against boot-level attacks/rootkits — notably **off by default** in the console; the instructor recommends turning it on since it carries no extra cost.
- IAM-based VM access control, blocking project-wide SSH keys, and manually adding your own SSH public keys are all available here — useful if you want to SSH in from an external tool rather than only via the console's built-in connect button.
- **All VM families are Shielded VMs by default** at no extra cost (see [[28-Compute-Hardening-and-Specialized-Instances]] for the full breakdown). For workloads that need data encrypted **while it's actively being processed** (not just at rest/in transit), **Confidential VM** is the additional opt-in layer on top of Shielded VM.
- **Trusted Image policy**: an organization policy that restricts which images a project's VMs/boot disks can be created from — the standard way to stop people spinning up VMs from random public images and enforce "only our approved, hardened images."

## Automation / startup scripts

- The "automation script" field is **cloud-init** under the hood (the same cloud-init standard used across virtually all cloud providers for VM bootstrapping) — you can supply a bash script (and likely YAML cloud-config, though the console UI framing leans toward bash).
- Custom metadata can also be passed to the instance at launch.

## Pricing model

- **Standard** provisioning = always-on, full price. **Spot** = discounted, interruptible instances (not guaranteed to keep running) — a cost-saving option for fault-tolerant/batch workloads.
- **Sole tenancy** is incompatible with shared-core machine types (makes sense — shared-core is definitionally multi-tenant).
- Three ways to pay less than on-demand, each with a different trade-off: **sustained-use discounts** (automatic, no commitment — kick in just from running an instance for a large chunk of the month), **committed-use discounts** (you commit upfront to 1 or 3 years of usage for a bigger discount, no other trade-off), and **Spot VMs** (biggest discount, up to ~80% off, but can be reclaimed at any time — batch/fault-tolerant workloads only).

## Availability policy and deletion protection

Three per-instance settings that sound similar and are frequently offered as each other's distractors:

| Setting | What it actually does |
|---|---|
| **Automatic restart** (availability policy) | Compute Engine automatically restarts the VM after a **crash or host-reported error** — i.e. a non-user-initiated stop. On by default for standard VMs. This is the answer for "restart the VM automatically if the system crashes." |
| **On host maintenance** | What happens during **planned Google maintenance**: `MIGRATE` (default — live migration, no reboot) or `TERMINATE` (the VM is stopped, then restarted if automatic restart is on). Changing this to TERMINATE *increases* downtime; it is not a crash-recovery feature. |
| **Deletion protection** | A flag on the instance that makes `delete` calls fail until it is cleared. The targeted, recommended answer for "prevent accidental deletion of a specific VM." It has no effect on crashes, and it's per-instance — unlike a project-wide IAM deny, which is blunt and disruptive. |

Note that **Spot/Preemptible VMs cannot use live migration and are not automatically restarted** when Google reclaims them — which is precisely why they're unsuitable for a critical always-on service, however cheap.

Related: a MIG's **autohealing** replaces an unhealthy instance with a *new* one (see [[15-Instance-Templates-and-Groups]]); it does not protect an individual VM from deletion and is not a substitute for deletion protection.

## Preemptible vs. Spot

Preemptible VMs are the older generation of the same idea; **Spot VMs** are the current name and the one to prefer in answers. Both offer up to ~60–91% off on-demand, can be reclaimed with 30 seconds' notice, and suit fault-tolerant, checkpointed, interruption-tolerant work: batch analytics, rendering, CI, Dataproc worker nodes. The legacy preemptible variant additionally had a hard **24-hour** maximum lifetime; Spot VMs have no fixed limit but no runtime guarantee either. Either name in an answer option is signalling the same trade-off.

## Exam-relevant takeaways

- Region/zone choice is permanent per-instance; migrating regions = launching new instances.
- E2 is the modern general-purpose recommendation; N1 is legacy.
- Secure Boot, service accounts, and SSH key management are the standard VM security levers to know.
- Startup automation on GCP Compute Engine = cloud-init, same as other major clouds.
- Spot vs. standard provisioning is the key cost-vs-durability tradeoff lever for VMs (parallels AWS Spot Instances).
- Custom machine types (E2/N2/N2D/N1 only) let you pick exact vCPU/memory rather than a predefined shape — the right answer whenever a scenario describes a workload that doesn't cleanly fit a standard machine type's ratio. Extended memory is the related lever for memory-heavy, CPU-light workloads specifically.
- Match the scenario to a **machine family**, not just a machine type: memory-heavy DB → memory-optimized; HPC/single-threaded → compute-optimized; ML/parallel workloads → accelerator-optimized; everything else → general-purpose.
- Live migration = maintenance-time host moves happen without a reboot, by default — a likely "does my VM go down during Google maintenance" distractor.
- Sustained-use (automatic) vs. committed-use (upfront 1-3yr commitment) vs. Spot (biggest discount, reclaimable) — three distinct cost levers, not variations of the same thing.

- **Automatic restart** = recover from crashes/host errors; **on host maintenance (migrate vs. terminate)** = behaviour during planned maintenance; **deletion protection** = block accidental deletion. Three separate settings, routinely offered as each other's distractors.
- Spot/Preemptible VMs are neither live-migrated nor auto-restarted when reclaimed — never the answer for a critical always-on service.

See also: [[13-Block-Storage]], [[05-Service-Accounts]]
