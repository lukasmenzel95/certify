---
tags:
  - gcp-ace
  - gke
  - kubernetes
  - containers
video-timestamp: "07:01:00 - 07:20:00"
related:
  - "[[17-VM-Manager]]"
  - "[[09-Cloud-Run-and-Functions]]"
  - "[[cheatsheet-compute-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/container-story-google-kubernetes-engine"
---

# Chapter 18 — Google Kubernetes Engine (GKE) Fundamentals

Note: the course treats this as a **primer**, not deep Kubernetes expertise — GKE gets heavy exam emphasis because Kubernetes originated at Google and GCP wants strong cloud-native workload competency from ACE candidates ([[01-Course-and-Exam-Overview]]).

## Autopilot vs. Standard — the core mode decision

- **Autopilot**: GKE provisions and manages the underlying node infrastructure for you — you don't see or manage nodes at all; workloads appear to run on fully abstracted compute (the instructor speculates it may run on Cloud Run-like infrastructure underneath, though this isn't officially confirmed). Much less operational overhead; best for teams that just want to run workloads without managing cluster infrastructure. You pay **per Pod**, not per node. Trade-off: Autopilot removes SSH access and privilege escalation on nodes, and restricts node affinity/host access — every Pod runs at the **Guaranteed QoS class** (a small config requirement, not automatic), and configuration options generally are more restrictive than Standard.
- **Standard**: you manage node pools directly — choose node machine type/size, zonal vs. regional node placement, autoscaling behavior, and image type. More control, more operational responsibility. You pay for **all provisioned node capacity**, regardless of actual utilization.
- Unless you specifically need Standard's fine-grained control, **Autopilot is Google's recommended default** — it applies hardened, battle-tested best practices out of the box and reduces the cluster's attack surface just by locking node access down.

## Cluster tiers (both modes)

- **Standard tier**: run containerized workloads with standard GKE/Kubernetes features.
- **GKE Enterprise** (the current name for what was previously described generically as an "Enterprise tier," and closely related to — and largely absorbing — the fleet-management side of Anthos, see [[29-Specialized-Platform-Services]]): adds GitOps-based configuration management, a managed service mesh, a managed policy controller (Policy Controller), fleet-based multi-cluster management, and multi-cluster ingress — aimed at organizations running many clusters across environments rather than a single cluster. It must be separately enabled at the project level even to select it when creating a cluster, and it's billed per vCPU across enrolled clusters on top of the normal GKE control-plane and node costs. Conceptually: a **fleet** (introduced above) is the grouping primitive, and GKE Enterprise is the paid tier that unlocks the richer cross-cluster tooling built on top of fleets.

## Cluster topology

- **Zonal cluster**: control plane and nodes in a single zone.
- **Regional cluster**: spans multiple zones within a region for higher availability.
- **Fleets**: a way to logically group and normalize management across **multiple** Kubernetes clusters — only relevant once you're running more than one cluster; skippable for single-cluster setups.
- **Release channels**: Rapid (newest features fastest), Regular, or Stable — controls how quickly the cluster picks up new GKE/Kubernetes versions. Regular is a reasonable default balance.

## Scale and security posture (good context, not deeply testable detail)

- GKE control planes are **operated by Google's own SRE team**, not just "managed infrastructure" — patching, upgrades, and availability are Google's responsibility, which is part of what the control-plane fee (below) pays for.
- GKE is positioned as the **most scalable managed Kubernetes offering**, supporting clusters up to roughly **15,000 nodes**.
- **Container-native networking** (GKE's own **BeyondProd** security model) is the underlying approach to Pod networking and workload isolation — good to recognize the name if it appears, not something to memorize deeply for ACE.
- **Node Auto Provisioning (NAP)**: an enhanced form of cluster autoscaling that can create *entirely new node pools* (not just resize existing ones) to fit workload requirements — the missing piece alongside HPA/VPA/Cluster Autoscaler that people sometimes call GKE's "4-way autoscaling."

## Node pools (Standard mode specifics)

- A **node pool** defines the machine type/size and count for a group of worker nodes.
- **Cluster autoscaler**: automatically adds/removes nodes based on workload demand — optional, off by default in manual setups.
- **Surge upgrade vs. blue/green upgrade**: two strategies for how node upgrades roll out.
- Practical warning: **clusters with fewer than 3 nodes may experience downtime during upgrades**, since there's no spare node capacity to shift workloads onto during the upgrade process.
- Node base image choices include Container-Optimized OS (COS) with containerd, or Ubuntu with containerd.

## Pricing

- GKE charges a **flat per-hour fee for the control plane** regardless of workload (course example: $0.10/hour ≈ $73/month baseline), **in addition to** the cost of the actual worker node VMs (Standard mode) — Autopilot bundles this differently since you don't provision nodes yourself, but the same underlying control-plane cost model applies.
- This control-plane fee is described as now standard across most managed Kubernetes offerings (previously some providers offered it free).

## Basic workflow demonstrated

- Deploying a workload (e.g. an NGINX or custom container image, including directly from Docker Hub) creates a **Deployment** (with replica count) and can attach a **Horizontal Pod Autoscaler**.
- **Exposing** a deployment creates a Kubernetes **Service** — choosing "load balancer" type auto-provisions an external GCP load balancer with a public endpoint, which the course highlights as dramatically easier than the equivalent manual ingress setup on other clouds.
- Interact with the cluster via **`kubectl`** — pre-installed and pre-authenticated in Cloud Shell once you fetch cluster credentials (`gcloud container clusters get-credentials ...`).
- Deleting a cluster (either mode) tears down everything associated with it, including deployed workloads and provisioned load balancers.

## Horizontal vs. Vertical Pod Autoscaling

Both are pod-level scaling mechanisms, distinct from the node-level **cluster autoscaler** described above, and both are directly configurable per workload rather than being cluster-wide settings:

- **Horizontal Pod Autoscaler (HPA)**: changes the **number of pod replicas** for a Deployment/ReplicaSet up or down based on observed metrics (CPU/memory utilization by default, or custom/external metrics via Cloud Monitoring). The right tool when a workload scales by handling more concurrent requests across more identical pod copies.
- **Vertical Pod Autoscaler (VPA)**: changes the **CPU/memory requests and limits** on a pod's containers based on observed historical usage, rather than the replica count. The right tool when the actual problem is that a workload's resource requests/limits are simply mis-sized (too high, wasting quota/cost, or too low, causing throttling/OOM-kills), which is a distinct symptom from "we need more copies of this pod."
- **VPA modes**: `Off` (only produces recommendations, doesn't apply them — useful for auditing sizing before committing), `Initial` (sets requests only at pod creation, never changes a running pod), and `Auto`/`Recreate` (actively evicts and recreates pods with updated resource requests when it recommends a change — note this does cause pod restarts, which matters for scenario questions about "does this cause downtime").
- **HPA and VPA should generally not both manage CPU on the same workload simultaneously** — they can fight each other, since HPA reacts to CPU utilization percentage while VPA is busy changing the CPU request the percentage is measured against. A common safe pattern is VPA on memory only, paired with HPA on CPU or custom metrics.
- This directly matches exam-guide language about "Managing Horizontal and Vertical autoscaling configurations" for GKE — expect a scenario question where the underlying problem is "our pods' CPU/memory limits don't match real usage" (→ VPA) versus "we need to handle more traffic by running more pod copies" (→ HPA).

## Cluster networking and access modes

- **VPC-native (alias IP) clusters** are the default and recommended mode: Pod and Service IPs come from **secondary IP ranges** on the cluster's subnet, so Pod addresses are real, routable VPC addresses. This is what makes Pod IPs visible to VPC firewall rules, VPC Peering, Cloud NAT, and Private Google Access. The legacy alternative, **routes-based** clusters, uses custom static routes and is not recommended. A requirement that "Pod IPs must stay on internal VPC ranges" is asking for a **VPC-native** cluster.
- **Private cluster** — nodes have no external IPs, and the control plane is reachable on a private endpoint. Outbound internet access then needs **Cloud NAT**, and access to Google APIs needs **Private Google Access**.
- **Authorized networks** — an allowlist of source CIDR ranges permitted to reach the cluster's control-plane endpoint. This is the recommended way to restrict who can run `kubectl` against a cluster, and pairs with a private cluster for the tightest posture.
- **Network Policy** must be enabled on the cluster before Kubernetes `NetworkPolicy` objects take effect; without it, all Pods can reach all other Pods (see [[19-Kubernetes-Core-Concepts]]).
- **Workload Identity** is the recommended way for Pods to authenticate to Google Cloud APIs — it binds a Kubernetes ServiceAccount to a Google service account and issues short-lived credentials, removing exported key files entirely (see [[33-Security-and-Governance-Services]]).

## Node lifecycle: upgrades, repair, and upgrade strategies

- **Node auto-upgrade** keeps node pools aligned with the control-plane version and applies **security patches automatically** — the answer to "nodes must receive security patches within N days and stay on a supported version with no manual work." It's enabled by default for clusters on a release channel.
- **Node auto-repair** recreates nodes that report unhealthy or fail consecutive health checks.
- **Maintenance windows and exclusions** control when automatic upgrades may run.
- **Upgrade strategies** for a node pool:
  - **Surge upgrade** (default) — `max-surge` extra nodes are created and `max-unavailable` existing nodes are drained at a time. Same mental model as a MIG rolling update: surge up first to avoid losing capacity.
  - **Blue/green upgrade** — an entire parallel set of new-version nodes is created, workloads are shifted, and the old nodes are drained only after validation. Slower and uses more resources, but gives a fast rollback.
  - **Manual migration to a new node pool** — create a node pool on the target version, cordon and drain the old pool in phases, then delete it. This is the answer when a question emphasises **minimal disruption and maximum control** over a production upgrade, because you control the pace and can stop at any point.
- Clusters with fewer than three nodes risk downtime during upgrades because there's nowhere to reschedule Pods.

## Cluster and workload autoscaling — which knob for which symptom

| Symptom | Mechanism |
|---|---|
| More traffic than current replicas can serve | **Horizontal Pod Autoscaler** (more Pod replicas) |
| Pods' CPU/memory requests don't match real usage | **Vertical Pod Autoscaler** (resize requests/limits) |
| Pods are Pending because no node has room | **Cluster Autoscaler** (add/remove nodes in a pool, e.g. 4→40) |
| Pending Pods need a shape no existing node pool provides | **Node Auto-Provisioning** (create a whole new node pool) |

A burst scenario that needs both more nodes *and* right-sized Pods is answered by **Cluster Autoscaler together with VPA**; a plain "scale nodes from 4 to 40" is the **node pool autoscaler** alone.

## Getting a workload onto GKE

The end-to-end flow the exam expects: write a **Dockerfile** → build an image → push it to **Artifact Registry** (or the older Container Registry) → write a **Deployment** manifest referencing that image → `kubectl apply -f deployment.yaml` → expose it with a **Service**. Off-the-shelf software (Jenkins, for example) follows the same path using the vendor's official public image, referenced directly from a Deployment manifest.

Before any `kubectl` command works you must fetch credentials: `gcloud container clusters get-credentials CLUSTER --region=REGION`.

## Exam-relevant takeaways

- Autopilot = no node management, simplest operationally; Standard = full node pool control — a likely direct scenario-question pairing.
- Know that GKE has a control-plane fee separate from node compute costs.
- Zonal vs. regional cluster placement, release channels, and node pool autoscaling are the key "how would you configure this cluster" exam levers.
- Exposing a Deployment as a `LoadBalancer`-type Service is the standard path to get external access to a workload — ties conceptually to [[16-Load-Balancing]].
- GKE Enterprise = the current paid, fleet-oriented tier built on top of Anthos-style fleet management — distinct from the free Standard tier's per-cluster feature set.
- HPA scales replica count based on utilization; VPA resizes CPU/memory requests based on historical usage — running both on the same metric for the same workload is a known anti-pattern.
- Autopilot bills **per Pod**; Standard bills for **all provisioned node capacity** regardless of use — a direct cost-model contrast likely to appear in a "which is cheaper for this workload" scenario.
- Node Auto Provisioning extends cluster autoscaling by creating new node pools on demand, not just resizing existing ones — the piece that completes GKE's "4-way" autoscaling story (HPA, VPA, Cluster Autoscaler, NAP).

- **VPC-native (alias IP)** clusters keep Pod IPs on real VPC ranges — the answer to "Pod IPs must stay internal"; pair with **Network Policy** for pod-level traffic control and a **private cluster + authorized networks** to lock down the control plane.
- **Workload Identity** is the recommended, keyless way for Pods to call Google Cloud APIs.
- **Node auto-upgrade** satisfies "patch nodes automatically within N days"; **node auto-repair** handles unhealthy nodes; for a minimal-disruption production version bump, creating a **new node pool and migrating workloads in phases** is the controlled answer.
- Four autoscalers, four symptoms: HPA (need more replicas), VPA (requests mis-sized), Cluster Autoscaler (Pods pending, need nodes), Node Auto-Provisioning (need a node pool that doesn't exist yet).
- `gcloud container clusters get-credentials` is mandatory before `kubectl`; the deploy path is Dockerfile → image → Artifact Registry → Deployment manifest → `kubectl apply`.

See also: [[17-VM-Manager]], [[09-Cloud-Run-and-Functions]]
