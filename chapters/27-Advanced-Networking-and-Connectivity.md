---
tags:
  - gcp-ace
  - networking
  - iap
  - service-mesh
  - private-connectivity
video-timestamp: "external-reference"
related:
  - "[[20-VPC-Networking]]"
  - "[[16-Load-Balancing]]"
  - "[[00-Executive-Summary]]"
sources:
  - "https://cloud.google.com/network-connectivity/docs/router"
  - "https://cloud.google.com/iap/docs"
  - "https://cloud.google.com/traffic-director"
  - "https://cloud.google.com/service-directory"
  - "https://cloud.google.com/network-intelligence-center"
  - "https://cloud.google.com/vpc/docs/flow-logs"
  - "https://cloud.google.com/vpc/docs/configure-serverless-vpc-access"
  - "https://cloud.google.com/vpc/docs/private-google-access"
  - "https://cloud.google.com/run/docs/securing/private-networking"
---

# Chapter 27 — Advanced Networking & Connectivity Services

Extends [[20-VPC-Networking]] and [[16-Load-Balancing]] with the services that handle dynamic routing, private access from serverless products, secure administrative access, and network observability.

## Cloud Router — dynamic routing

- A distributed, fully managed **BGP** speaker/responder. It works alongside Cloud Interconnect, Cloud VPN, and router appliances to generate **dynamic routes** in a VPC from BGP-learned and custom-learned routes.
- Important architectural split: Cloud Router only manages **BGP sessions** — actual packet routing/forwarding is handled underneath by Google's network virtualization layer. Cloud Router itself never forwards a packet.
- Required for Dedicated/Cross-Cloud/Partner Interconnect and router appliances; required for HA VPN; optional for Classic VPN. Cloud NAT relies on Cloud Router for control-plane purposes, but not for BGP session management specifically.
- Supports IPv4-only, IPv6-only, or combined (multiprotocol BGP) sessions — IPv6 BGP isn't supported on Classic VPN tunnels or Cross-Cloud Interconnect VLAN attachments.

## Cloud IAP (Identity-Aware Proxy) — access without a public IP

- **IAP TCP forwarding** lets you SSH/RDP into VM instances that have **no external IP address** (or that shouldn't allow direct internet access), by tunneling the traffic through an IAP-managed, encrypted, identity-checked proxy.
- Setup requires a firewall rule allowing ingress **specifically from IAP's IP range (`35.235.240.0/20`, or `2600:2d00:1:7::/64` for IPv6)** on the relevant ports (22 for SSH, 3389 for RDP) — this is a fact worth memorizing verbatim, since it's a concrete, testable configuration detail.
- Access is controlled via the **IAP-Secured Tunnel User** role (`roles/iap.tunnelResourceAccessor`), grantable at the project level (access to all VMs) or on a specific VM, and can be further scoped with IAM Conditions (e.g. restrict to a specific destination port). SSH itself still additionally requires Compute-level roles (e.g. Compute Instance Admin, or Service Account User if connecting via a service account) — IAP grants the tunnel, not VM access by itself.
- Practical connectivity note: `gcloud compute ssh` automatically uses IAP tunneling when the target instance has no external IP; the `--tunnel-through-iap` flag forces it even when an external IP exists, and `--internal-ip` bypasses it entirely for same-VPC clients.
- Known limits: not intended for bulk data transfer (Google may rate-limit abuse), and idle tunnels auto-disconnect after **one hour**.
- Beyond TCP forwarding, IAP more broadly is Google's proxy layer for adding identity-based access control in front of App Engine, Cloud Run, GKE, Compute Engine, and on-premises apps — including support for external identities and Workforce Identity Federation.

## Traffic Director — managed service mesh control plane

- A fully managed, globally available **control plane** for a service mesh — conceptually similar to running your own Envoy-based mesh in Kubernetes, except Google runs and scales the control plane for you (no install, no in-cluster maintenance).
- In a typical mesh, each service's pod runs a sidecar proxy (usually Envoy) that intercepts traffic and consults the control plane for routing/policy decisions; Traffic Director is that control plane, decoupled from any single cluster.
- Adds global, proximity-aware load balancing with automatic failover across clusters/regions, zero-trust-oriented security integration, and rich observability.
- Works across **multi-cluster Kubernetes, VMs, hybrid/multi-cloud, and proxyless gRPC** services (gRPC apps that get mesh capabilities natively, without a sidecar) — a broader reach than "just GKE."

## Service Directory — universal service registry

- A managed platform to **discover, publish, and connect services** regardless of where they run (GCP, other clouds, on-premises) — solves the problem of hardcoded or config-file-based endpoint locations breaking down at microservices/multi-cloud scale.
- Each registered service instance is reflected in **DNS** and queryable over HTTP/gRPC; access can be controlled via IAM at the network/project/service-account level.
- Integrates with **Cloud DNS**: create a Service Directory zone tied to a namespace so internal clients can resolve service names via DNS (external clients must use HTTP/gRPC instead). Commonly paired with a load balancer as the registered "provider" for a service, so lookups resolve to the load balancer address.

## Network Intelligence Center — network observability

A single console with four modules for GCP network visibility, monitoring, and troubleshooting:

1. **Network Topology** — auto-generates a visual graph of your network resources and their relationships from real-time telemetry/config/logs, with no agent configuration required.
2. **Connectivity Tests** — simulates (and in some cases actively verifies) the expected forwarding path between two endpoints across VPCs, VPN tunnels, or VLAN attachments — useful for diagnosing "why can't A reach B" before it becomes a production incident.
3. **Performance Dashboard** — shows packet loss and latency between the zones/regions you actually use, helping distinguish an application-level problem from an underlying network problem.
4. **Firewall Insights** — reports on firewall rule usage and helps identify overly permissive or unused rules to tighten configuration safely.

## VPC Flow Logs — packet-level network telemetry

- Samples packets to/from VM instances (including GKE nodes), Cloud Run resources configured with Direct VPC egress, and traffic through Interconnect VLAN attachments, aggregating them by IP-connection 5-tuple into flow log entries viewable in Cloud Logging (or exportable anywhere Cloud Logging export supports).
- Use cases: network monitoring/diagnosis, traffic-cost optimization analysis (e.g. cross-region or cross-country traffic), and network forensics (which IPs talked to which, when).
- Configurable at **organization, VPC network, subnet, VLAN attachment, or Cloud VPN tunnel** scope. Logs are retained in Cloud Logging for 30 days by default unless you set custom retention or export them.
- Tunable parameters: **aggregation interval** (5 seconds default, up to 15 minutes) and **secondary sampling rate** (how many of the already-sampled flow entries are actually kept and written — default differs by API used to configure it). Metadata annotations (source/destination names, geographic region) can be trimmed to save storage.
- Interacts with firewall rules asymmetrically: **egress** packets are sampled even if a firewall rule denies them; **ingress** packets denied by a firewall rule are **not** sampled at all.
- Introduces no measurable delay or performance penalty when enabled — a useful fact against "will this slow down my network" style distractors.

## Private access patterns for serverless & private networking

- **Private Google Access (PGA)**: lets Compute Engine instances **without an external IP** reach Google APIs/services (Cloud Storage, BigQuery, Pub/Sub, container registries, package repos, etc.) over Google's internal network path, instead of needing a public IP or Cloud NAT. Enabled per-subnet with no downtime. Does **not** apply to reaching arbitrary public IPs on the internet (including other GCP customers' load balancers/VMs) — it's specifically for first-party Google API/service traffic.
- **Serverless VPC Access connector**: bridges the separate logical network that App Engine/Cloud Functions/Cloud Run live on into a specific VPC network, so serverless workloads can reach VM IPs, Memorystore, and other VPC-internal resources. A connector is scoped to **one VPC network** and one region, has a configurable min/max bandwidth (200–1,000 Mbps), and can be shared across multiple apps/functions in that same region. Note: using a connector does **not** place the serverless service *inside* the VPC — you still need to separately restrict public ingress to that service via its own access controls.
- **Cloud Run private networking**: by default Cloud Run resources aren't attached to any VPC. Outbound (egress) traffic into a VPC requires either **Direct VPC egress** or a Serverless VPC Access connector. Inbound (ingress) access to a Cloud Run service from inside a VPC can go through Private Google Access (resolves the default `run.app` URL, but the source IP shows as `0.0.0.0` in logs), a **Private Service Connect** endpoint (gives it a real internal IP), or an internal Application Load Balancer if load-balancing features are needed. Setting a Cloud Run service's ingress to `internal` restricts it to traffic from the same project/Shared VPC/VPC-SC perimeter — with specific extra configuration required for traffic arriving from other Cloud Run services, App Engine, or other Google Cloud services.

## Hybrid connectivity options — choosing between them

Four ways to reach Google from on-premises, and questions distinguish them by **bandwidth, latency predictability, encryption, and whether they reach your VPC or only Google's public APIs**:

| Option | Reaches | Typical capacity | Encrypted by default | Chosen when |
|---|---|---|---|---|
| **Cloud VPN** (HA VPN / Classic VPN) | Your VPC, over the **public internet** | ~3 Gbps per tunnel (aggregate with multiple tunnels) | **Yes** — IPsec | Fast, cheap, low-maintenance private connectivity; encryption is a hard requirement; bandwidth needs are modest |
| **Dedicated Interconnect** | Your VPC, over a **direct physical cross-connect** to Google | 10 or 100 Gbps circuits, bundled up to 8 (80–200 Gbps) | **No** (add MACsec or VPN over Interconnect) | Very high, predictable throughput and **consistently low latency**; you can colocate equipment in a Google peering facility |
| **Partner Interconnect** | Your VPC, via a **service provider's** network | 50 Mbps – 50 Gbps per attachment | No | You can't reach a Google colocation facility, or need less than a full 10 Gbps circuit; latency is less predictable because of the extra hop |
| **Direct / Carrier Peering** | Google's **public APIs and services only** — *not* your VPC's private ranges | Varies | No | Optimising access to Google public endpoints; never the answer for private VPC connectivity |

Decision shortcuts the exam relies on:

- "Fast and secure, minimal maintenance and cost" → **Cloud VPN**. Interconnect is faster but means a physical cross-connect, lead time, and much higher cost that the scenario didn't ask for.
- "Sub-5 ms latency and ~80 Gbps aggregate" → **Dedicated Interconnect**. Partner Interconnect can reach high bandwidth but the provider hop makes strict latency targets unpredictable; Cloud VPN can't hit that bandwidth and can't guarantee latency over the public internet.
- "Encrypted site-to-site link **and** routes must update automatically as we add subnets" → **HA VPN paired with Cloud Router using BGP**. Classic VPN with static routes fails the automatic-route requirement; Dedicated Interconnect alone isn't encrypted.
- Both Interconnect flavours **require Cloud Router** for BGP; HA VPN requires it too, Classic VPN only optionally.
- **Global dynamic routing mode** on the VPC propagates BGP-learned routes across all regions; regional mode keeps them in the attachment's own region.
- **Network Connectivity Center** provides hub-and-spoke topologies for connecting many sites through Google's backbone.

Bulk *data migration* is a separate question from connectivity: for a one-time move of petabyte-scale data, **Transfer Appliance** beats building network capacity (see [[26-Data-Analytics-and-ETL-Services]]) — Interconnect is an ongoing network product, not a migration tool.

## Exam-relevant takeaways

- Cloud Router manages BGP sessions only — it does not forward packets itself.
- IAP TCP forwarding requires a firewall rule allowing ingress from `35.235.240.0/20`, plus the IAP-Secured Tunnel User role — a very specific, testable fact.
- Traffic Director = managed service mesh control plane, distinct from a load balancer — works across GKE, VMs, and proxyless gRPC.
- Service Directory = universal service registry with DNS/HTTP/gRPC resolution — solves multi-cloud/hybrid service discovery.
- Network Intelligence Center's four modules (Topology, Connectivity Tests, Performance Dashboard, Firewall Insights) are each testable individually.
- VPC Flow Logs sampling is asymmetric with firewall rules: denied ingress isn't logged, denied egress still is.
- Private Google Access is for reaching **Google APIs** without a public IP; it is not general internet access — that's what Cloud NAT is for.
- Serverless VPC Access connector ≠ putting the serverless service inside the VPC — it only opens an egress path; ingress security is still a separate concern.

- Hybrid connectivity by requirement: encrypted + cheap + low-maintenance → **Cloud VPN**; very high, predictable bandwidth with sub-5ms latency → **Dedicated Interconnect**; can't colocate or need sub-10 Gbps → **Partner Interconnect**; Google public APIs only → **Direct/Carrier Peering** (never for private VPC access).
- Interconnect is not encrypted by default; "encrypted **and** routes update automatically" → **HA VPN + Cloud Router with BGP**, not Classic VPN with static routes.
- Cloud Router is required for Interconnect and HA VPN; global dynamic routing mode propagates learned routes across regions.

See also: [[20-VPC-Networking]], [[16-Load-Balancing]], [[00-Executive-Summary]]
