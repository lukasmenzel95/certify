---
tags:
  - gcp-ace
  - kubernetes
  - gke
  - containers
video-timestamp: "07:35:54 - 08:03:36"
related:
  - "[[18-GKE-Fundamentals]]"
  - "[[20-VPC-Networking]]"
  - "[[cheatsheet-kubernetes]]"
sources:
  - "https://cloud.google.com/learn/what-is-kubernetes"
---

# Chapter 19 — Kubernetes Core Concepts (Primer)

Deeper primer beyond [[18-GKE-Fundamentals]] — general Kubernetes concepts that apply regardless of provider, since GKE just hosts standard upstream Kubernetes.

## What Kubernetes is

Open-source container orchestration system for automating deployment, scaling, and management of containers — originally built at Google, now maintained by the **Cloud Native Computing Foundation (CNCF)**. Commonly abbreviated **K8s** (the "8" represents the 8 letters between K and s).

Rough positioning vs. Docker: Docker itself is a container runtime/toolset (and Docker Swarm is its orchestration layer); Kubernetes is really more comparable to Docker Swarm than to Docker itself. Kubernetes' advantage is running containerized apps distributed across multiple nodes (VMs) rather than a single machine.

## Cluster hierarchy

- **Cluster**: the whole logical grouping of everything below.
- **Namespace**: a named logical subdivision within a cluster, used to isolate workloads sharing the same cluster (think "a slice of the cluster pie").
- **Node**: the underlying compute (VM, or in some managed offerings a serverless container) — two kinds:
  - **Control plane node** (formerly called "master node" — outdated term still seen in older docs/tutorials): manages scheduling, restarting, and overall cluster state.
  - **Worker node**: runs your actual application workloads (pods/containers).

## Pods — the core unit

- The **smallest deployable unit** in Kubernetes — an abstraction layer over one or more containers that share storage, networking, and settings.
- Typically one pod = one logical application, though it can hold multiple containers if they're tightly coupled (uncommon in practice).
- Each pod gets its own **private IP address**; containers within a pod share that IP and talk to each other via `localhost` on their respective ports.
- Pods can mount a **shared storage volume** accessible to all their containers.
- **Pod IPs are ephemeral** — when a pod dies and is replaced, the new pod gets a new IP. This is exactly why Kubernetes **Services** exist (see below).
- `kubectl get pods -o wide` shows pod IPs.

## Key control-plane components

- **API server**: the front door / "backbone of communication" for the entire cluster — everything (UI, API calls, `kubectl`) goes through it. Horizontally scalable (run multiple instances, load-balanced).
- **Scheduler**: decides which node a new pod should run on.
- **Controller manager**: a control loop that continuously reconciles actual cluster state back to desired state (e.g., restarting a crashed pod). Think of it as Kubernetes' "brain."
- **etcd**: the key-value store that persists cluster state — the controller manager relies heavily on it.
- **Cloud controller manager**: links the cluster to a specific cloud provider's services — in managed offerings like GKE, this is typically already provisioned for you and easy to overlook.

## Key worker-node components

- **kubelet**: an agent on every node (control plane and worker) that lets `kubectl`/the API server actually interact with that node.
- **kube-proxy**: handles routing/filtering rules for traffic reaching pods on that node.
- **Container runtime**: what actually runs the containers inside pods.
- **CoreDNS** (a.k.a. kube-dns): cluster-internal DNS resolution — traffic path for a user request is roughly: DNS (CoreDNS) → proxy/iptables → the pod's container.

## Services, Ingress — solving the "ephemeral IP" problem

- A **Service** gives a set of pods a stable IP address or DNS name (and can act as a load balancer across those pods) — necessary because pod IPs are ephemeral. Naming caveat: "service" here is Kubernetes-specific terminology and is easily confused with the more general cloud meaning of "a continuously running application/workload."
- **Ingress**: translates HTTP(S) routing rules to point at Services — commonly how an external cloud load balancer gets wired up to route into the cluster. Called out as one of the trickier concepts to master.

## Deployments & ReplicaSets

- A **Deployment** provides declarative updates for pods, and is **always** backed by a **ReplicaSet** underneath — even a "single pod" deployment is technically a ReplicaSet of size 1.
- **ReplicaSet**: maintains a stable set of replica pods running at any given time (redundancy/availability guarantee). You generally don't create ReplicaSets directly — you go through a Deployment.
- Relationship: **Deployment → manages ReplicaSet → manages Pods.**
- The built-in Deployment controller can be swapped for GitOps-style tools (**Argo CD, Flux, Jenkins X**) for more advanced, Git-driven deployment workflows — the built-in controller alone doesn't do GitOps.
- **StatefulSets**: guarantee ordering/uniqueness for pods — used for stateful workloads like databases where read/write ordering matters. Considered hard to operate well; the pragmatic recommendation is to run databases as an **external managed service** (e.g. Cloud SQL, Spanner) rather than as a StatefulSet inside the cluster whenever possible.

## Configuration, secrets, and other workload controllers

A handful of object types show up constantly once you go past "just run a pod" — worth knowing each by name and purpose:

- **ConfigMap**: stores non-confidential app configuration as key-value pairs, decoupled from your container image — change config without rebuilding the image.
- **Secret**: same idea as a ConfigMap, but for sensitive data (passwords, tokens, API keys) — options exist to encrypt it, and it's handled with more care by the cluster (e.g. not written to disk in plain text on nodes where possible).
- **Network Policy**: acts as a **virtual firewall at the namespace or pod level** — by default every pod can talk to every other pod in the cluster, and a Network Policy is how you restrict that.
- **Volumes / Persistent Volumes (PV) / Persistent Volume Claims (PVC)**: a **Volume** is storage mounted into a pod (shared across its containers); a **Persistent Volume** is a cluster-managed storage resource that outlives any one pod, and a **Persistent Volume Claim** is how a pod requests/binds to one — the mechanism for giving a workload durable storage beyond the pod's own ephemeral lifecycle.
- **DaemonSet**: ensures a copy of a pod runs on **every** (or every matching) node — used for node-level agents like logging/monitoring collectors, not for scaling application replicas.
- **Job**: runs a pod to completion for a **one-off or batch task**, rather than keeping it running indefinitely like a Deployment does.
- **Labels**: key-value tags on objects, used to select/filter resources (e.g. `kubectl get pods -l app=nginx`) — the general-purpose mechanism for organizing and querying objects across the cluster.

## Manifest files

- A **manifest file** is the general term for any Kubernetes YAML/JSON configuration file defining one or more components — you'll also see them called "podspec files" or "Kubernetes configuration files," but they're all manifests.
- Can be YAML (by far the most common, human-authored) or JSON (rarer, typically machine-generated).
- A single manifest can define **multiple** components, separated by `---` in YAML.
- Applied via `kubectl apply -f <file>`.

## Helm — the Kubernetes package manager

- Simplifies deploying/managing/versioning applications on a cluster using reusable **charts** (pre-packaged, shareable bundles of Kubernetes resource definitions).
- Provides versioning and rollback for your application configs; integrates well with GKE but isn't GKE-specific.
- Chart structure includes a `Chart.yaml` plus a `charts/` directory for dependencies (e.g. a WordPress chart depending on other charts).

## Service types — the four values of `spec.type`

"Service" was introduced above as the answer to ephemeral Pod IPs; the **type** determines who can reach it, and questions distinguish them by name:

| Type | Reachable from | Typical use |
|---|---|---|
| **ClusterIP** (default) | Inside the cluster only | Internal service-to-service calls — the answer for "backend API must not be reachable from the internet" and for "service A must reliably call service B even as B's Pods are rescheduled" |
| **NodePort** | Outside, via `<NodeIP>:<30000–32767>` | Rarely used directly; the building block underneath LoadBalancer |
| **LoadBalancer** | The internet (or the VPC, if annotated internal) | Publishing a frontend — on GKE this provisions a Google Cloud load balancer automatically |
| **ExternalName** | N/A — returns a CNAME | Aliasing an external DNS name into the cluster |

Every Service also gets a stable in-cluster **DNS name** (`service.namespace.svc.cluster.local`, usually shortened to just `service`), resolved by CoreDNS. Calling a backend by its **ClusterIP Service DNS name** — not by Pod IP, not by a hardcoded address — is the recommended pattern for inter-service communication, and it is the answer to "how do we keep frontend↔backend communication working through updates, rescheduling, and scaling."

**Ingress** sits above Services: it defines HTTP(S) host/path routing rules that map to one or more Services, and on GKE it provisions an external (or internal) Application Load Balancer. Use a LoadBalancer Service for a single L4 endpoint; use Ingress when you need L7 routing, TLS termination, or several services behind one address.

## Rollouts and probes

- A Deployment's default update strategy is **RollingUpdate**, tuned with `maxSurge` and `maxUnavailable` — the same trade-off as a managed instance group (see [[32-Reliability-DR-and-Deployment-Strategies]]). The alternative strategy is `Recreate`, which accepts downtime.
- `kubectl rollout status deployment/NAME` watches a rollout; **`kubectl rollout undo deployment/NAME`** rolls back to the previous ReplicaSet.
- **Readiness probe** — decides whether a Pod should receive traffic; a failing readiness probe removes the Pod from Service endpoints without restarting it. **Liveness probe** — decides whether the container is stuck; a failing liveness probe restarts it. **Startup probe** — gives slow-booting containers time before the other probes apply. Confusing readiness and liveness is a classic distractor: readiness controls *traffic*, liveness controls *restarts*.
- **Resource requests** drive scheduling (which node a Pod fits on) and **limits** cap consumption; a Pod whose limits equal its requests is in the **Guaranteed** QoS class, which is what GKE Autopilot requires.

## Exam-relevant takeaways

- Know the hierarchy: Cluster → Namespace → Node (control plane vs. worker) → Pod → Container.
- Know Deployment → ReplicaSet → Pod as the standard path for running workloads — this is heavily tested.
- Know that pod IPs are ephemeral and Services exist specifically to solve that.
- Know Ingress = HTTP routing into Services, distinct from a Service itself.
- Know that StatefulSets are for ordered/stateful workloads, but databases are usually better run outside the cluster on a managed service.
- ConfigMaps (non-secret config) vs. Secrets (sensitive data) is a simple but genuinely testable distinction — same shape, different sensitivity handling.
- Network Policies restrict pod-to-pod traffic (default is allow-all within the cluster) — the Kubernetes-native equivalent of a firewall rule, distinct from a VPC firewall rule.
- DaemonSet = one pod copy per node (agents/collectors); Job = run-to-completion batch task; Deployment = long-running, replicated app — three different controller shapes for three different needs.
- PV/PVC is the standard pattern for durable storage in Kubernetes — a Volume alone only lasts as long as the pod.

- **ClusterIP** = internal only (the answer for a backend that must not be internet-reachable, and for stable service-to-service calls via its DNS name); **NodePort** = node IP:port; **LoadBalancer** = provisions a cloud load balancer; **ExternalName** = CNAME alias.
- Calling a backend by its **Service DNS name** — never by Pod IP — is what keeps communication working through updates, rescheduling, and scaling.
- **Readiness** probes control whether a Pod receives traffic; **liveness** probes control whether it gets restarted. Don't swap them.
- Deployment rollouts use `maxSurge`/`maxUnavailable` like a MIG; `kubectl rollout undo` is the one-command rollback.

See also: [[18-GKE-Fundamentals]], [[20-VPC-Networking]]
