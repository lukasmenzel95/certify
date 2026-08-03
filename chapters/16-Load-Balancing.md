---
tags:
  - gcp-ace
  - networking
  - load-balancing
video-timestamp: "06:12:57 - 06:40:00"
related:
  - "[[15-Instance-Templates-and-Groups]]"
  - "[[20-VPC-Networking]]"
  - "[[cheatsheet-networking]]"
sources:
  - "https://cloud.google.com/load-balancing/docs/choosing-load-balancer"
---

# Chapter 16 — Cloud Load Balancing

## Application vs. Network Load Balancer

- **Application Load Balancer (ALB)**: operates at **Layer 7** (HTTP/HTTPS). Best when you need to route based on HTTP-level information (host, path, headers). Standard choice for typical web applications.
- **Network Load Balancer (NLB)**: operates at **Layer 3/4** (TCP/UDP). Best for high-throughput, protocol-level traffic that isn't HTTP — e.g. game servers, or anything needing raw TCP/UDP handling rather than HTTP semantics.

## Regional vs. Global

- **Regional**: scoped to a single region — simpler, sufficient for workloads that don't need global distribution.
- **Global**: distributes across regions via Google's global network backbone. Note from hands-on troubleshooting: a **regional external ALB** hit persistent "stream timeout" errors reaching a healthy backend in this walkthrough, while switching to a **global external ALB** with an otherwise identical setup resolved it — worth knowing that regional vs. global ALB behavior isn't purely a "where" decision; in practice it can affect whether traffic reaches the backend reliably, and global is a reasonable fallback if a regional setup is unexpectedly flaky.

## Setup components

1. **Frontend configuration**: protocol (HTTP/HTTPS), port, IP address (ephemeral vs. **static** — static recommended for anything beyond a quick test, since the address won't change), and network tier (Premium = Google's global backbone edge peering; Standard = traffic enters/exits at a peer location closer to the region — Standard can make more sense for a genuinely regional deployment).
2. **Backend service**: points at a **Managed Instance Group** (or other backend types), with a port, balancing mode (e.g. utilization-based), and an attached **health check**.
3. **Proxy-only subnet**: required for ALBs — a dedicated subnet reserved for the load balancer's internal proxy layer (distinct from your regular application subnets). Must be created (or reused) per region where the ALB operates.
4. **Health check**: same mechanism as MIG auto-healing ([[15-Instance-Templates-and-Groups]]) — can be attached directly to the backend service instead of (or alongside) the instance group's own health check; the course's guidance is to let the **load balancer's** health check be the source of truth rather than duplicating one on both the group and the LB.
5. **Routing rules**: default routes send all unmatched traffic to your backend; **path matchers** allow more advanced host/path-based routing rules for splitting traffic across multiple backends.
6. **Cloud Armor**: the built-in security policy layer for load balancers — application-layer rules (allow/deny by IP, rate limiting, etc.) attached to the backend service. Useful for basic WAF-style protection without a separate product. It divides the DDoS/security problem into layers: **Cloud Load Balancing itself** absorbs Layer 3/4 volumetric and protocol attacks (SYN floods, ICMP floods, DNS amplification, Slowloris-style attacks), while **Cloud Armor** handles Layer 3–7 protections on top of that — geography/IP-based allow and deny rules, plus Layer 7 application-layer filtering against threats like SQL injection and cross-site scripting (mapping to the OWASP Top 10). Because it works alongside HTTP(S) load balancing, Cloud Armor can also protect hybrid/multi-cloud backends, including an application sitting in your own data center. A Cloud Armor policy is an ordered, prioritized list of rules plus a default rule: incoming requests are evaluated in priority order, the first matching rule's action (allow or deny) wins, and if nothing matches, the default rule's action applies. One policy can be reused across multiple backend services, but each backend service can only have one Cloud Armor policy attached at a time. All of this telemetry flows into Cloud Logging, Cloud Monitoring, and Security Command Center for analysis.
7. **Cloud CDN**: optional, paid, accelerates web content delivery — easy to enable directly on the backend service.
8. **Logging**: enabled per backend service with a configurable **sample rate** (0 to 1) — set to 1 to log all requests when debugging; logging is a backend-service-level setting, not a separate global toggle.

## Choosing between load balancers (official decision framework)

Google's own guidance frames the choice around three questions asked in sequence:

1. **What traffic type?** HTTP/HTTPS → an Application Load Balancer. Plain TCP that can tolerate proxy termination (optionally with SSL offload) → a proxy Network Load Balancer. Anything needing the client's original source IP preserved, or protocols beyond TCP/UDP (ESP, GRE, ICMP, SCTP) → a passthrough Network Load Balancer.
2. **External or internal?** External load balancers accept traffic from the public internet into your VPC; internal load balancers only serve clients already inside the VPC (or connected to it via Peering, Cloud VPN, or Interconnect).
3. **Global/cross-region or regional?** Global (external) or cross-region (internal) load balancers distribute across multiple regions and are the right choice when backends span regions or you expect to expand globally. Regional load balancers keep everything — including TLS termination — inside one region, which matters when jurisdictional/compliance rules require traffic to stay in a specific region; global load balancers terminate TLS at whichever edge location is closest to the client, which is better for latency but means TLS termination location isn't pinned to one region.

Two further architectural distinctions worth knowing cold:

- **Proxy vs. passthrough**: proxy load balancers (all Application Load Balancers, and proxy Network Load Balancers) terminate the client's connection at the load balancer — either at a Google Front End or an Envoy proxy — then open a fresh connection to the backend, meaning the backend sees the proxy's IP, not the original client IP, by default. Passthrough load balancers don't terminate anything; packets arrive at the backend VM with source/destination IP (and port, where applicable) unchanged, and the backend VM replies directly to the client (**direct server return**) rather than routing the response back through the load balancer. If an authentication scheme depends on the same client IP being visible across the whole connection lifecycle, that favors a passthrough load balancer — though for HTTP(S) Application Load Balancers specifically, Google's recommended alternative is to authenticate via **Cloud IAP** rather than relying on IP-based checks.
- **Premium vs. Standard Network Service Tier**: Premium Tier routes traffic over Google's own global backbone, entering/exiting as close to the client as possible — better latency, but the only option for some load balancer types (e.g. the global external Application Load Balancer can only run in Premium Tier). Standard Tier routes over regular ISP peering closer to the load balancer's own region — cheaper, but not available for every load balancer type and not appropriate when performance/latency is a hard requirement. Internal load balancers always run on the Premium-Tier backbone by default, but without the internet egress charges that Premium Tier normally carries for external traffic.

Resilience follows directly from scope: a global load balancer survives a regional outage (traffic just shifts to remaining regions); a regional load balancer only survives a zonal outage within that region, and a regional outage takes the whole regional load balancer down with it — a useful fact for "how do I design for HA" scenario questions layered on top of the material in [[15-Instance-Templates-and-Groups]].

## Network Endpoint Groups (NEGs) — backends beyond instance groups

A backend service doesn't have to point at a managed instance group. **Network Endpoint Groups** are the mechanism for everything else, and each type answers a specific scenario:

| NEG type | Backends it represents |
|---|---|
| **Serverless NEG** | Cloud Run, Cloud Functions, or App Engine services |
| **Zonal NEG** (`GCE_VM_IP_PORT`) | Specific VM IP:port pairs — used for container-native load balancing straight to GKE Pods |
| **Internet NEG** | An external backend outside Google Cloud, addressed by FQDN or IP |
| **Hybrid connectivity NEG** | On-premises or other-cloud backends reachable over Interconnect/VPN |
| **Private Service Connect NEG** | A published PSC service as a backend |

**Serverless NEGs** are the specific answer for "put an external Application Load Balancer in front of Cloud Run" — which is how you add cross-region routing, a custom domain with a Google-managed certificate, Cloud CDN, Cloud Armor, or weighted splitting *across regions* on top of Cloud Run's own revision-level traffic splitting.

## Backend service settings worth knowing

- **Balancing mode** — how a backend's capacity is measured: `UTILIZATION` (instance-group CPU), `RATE` (requests per second, per instance or per group), or `CONNECTION` (for L4). Combined with `capacityScaler`, this is how traffic is shaped across backends, including draining a backend to zero for a blue/green cutover.
- **Health checks** decide which backends receive traffic. Protocol options are HTTP/HTTPS/HTTP2, TCP, SSL, and gRPC; an HTTP health check can target a specific path such as `/health` and requires a 200 response. Tunables are check interval, timeout, and healthy/unhealthy thresholds ("recreate after 4 failed checks 15 seconds apart" translates directly into `--unhealthy-threshold=4 --check-interval=15s`). Firewall rules must allow Google's health-check ranges (`35.191.0.0/16` and `130.211.0.0/22`) to reach the backends.
- **Session affinity** — client IP, generated cookie, or header-based, when a workload needs sticky sessions.
- **SSL certificates** — Google-managed certificates are provisioned and renewed automatically for domains you control; self-managed certs are uploaded. Global external ALBs also support SSL policies to constrain TLS versions/ciphers.
- **Static IP** — reserve a **global** static external IP for a global load balancer and a **regional** one for a regional load balancer. A reserved LB frontend IP is what lets backends be replaced (blue/green, instance recreation) without ever changing DNS.

## Exam-relevant takeaways

- ALB = Layer 7/HTTP; NLB = Layer 3-4/TCP-UDP — a very likely direct exam pairing.
- Load balancers need: a frontend (IP/port/protocol), a backend service (pointing at a MIG), a health check, and (for ALBs) a proxy-only subnet.
- Cloud Armor = application-layer security policies (WAF-like) attached at the backend service level.
- Static IPs are the practical recommendation for any load balancer frontend meant to last beyond a quick test.
- Know that global vs. regional Application Load Balancer is a real architectural choice with practical connectivity implications, not just a "closer to my users" cosmetic setting.
- Official decision order: traffic type → external vs. internal → global/cross-region vs. regional. Proxy vs. passthrough determines whether the backend sees the real client IP. Premium vs. Standard Tier is a latency/cost trade-off, not available for every load balancer type.
- Global load balancers survive a regional outage; regional load balancers only survive a zonal outage within their own region.

- **Serverless NEGs** are how an external Application Load Balancer fronts Cloud Run / Cloud Functions / App Engine — the answer for adding cross-region routing, custom domains, CDN, or Cloud Armor on top of Cloud Run.
- Health checks: pick the protocol and path (e.g. HTTP on `/health` expecting 200); interval and unhealthy-threshold map directly to phrasings like "recreate after 4 failed checks 15 seconds apart." Allow `35.191.0.0/16` and `130.211.0.0/22` through the firewall.
- Reserve a **global** static IP for a global LB frontend so backends can be replaced (blue/green, instance recreation) without ever touching DNS.

See also: [[15-Instance-Templates-and-Groups]], [[20-VPC-Networking]]
