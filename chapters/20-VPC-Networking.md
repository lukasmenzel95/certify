---
tags:
  - gcp-ace
  - networking
  - vpc
  - firewall
  - vpn
  - dns
  - nat
video-timestamp: "08:03:36 - 08:32:00"
related:
  - "[[16-Load-Balancing]]"
  - "[[19-Kubernetes-Core-Concepts]]"
  - "[[21-Infrastructure-as-Code]]"
  - "[[cheatsheet-networking]]"
---

# Chapter 20 — VPC Networking Fundamentals

## VPC basics

A **VPC (Virtual Private Cloud)** is a logically isolated slice of the Google Cloud network where you launch resources.

- The number of resources you can launch is governed by **CIDR range** (CIDR notation: an IP-address-like format with a `/N` suffix). Counter-intuitively, **the larger the CIDR suffix number, the smaller the available IP range** (e.g. `/16` has far more addresses than `/24`) — not something you need to calculate for the exam, but useful to understand conceptually.
- You never launch a resource directly "into" a VPC — you launch it into a **subnet**, which is a subdivision of the VPC with its own (smaller) CIDR range.

## Public vs. private subnets

- **Public subnet**: can reach the internet. **Private subnet**: can't.
- Important nuance: there's **no hard technical flag** that marks a subnet as "private" — you simply don't assign external/public IP addresses to resources in it. "Private" is a matter of configuration/convention, not a distinct subnet type.

## Regional structure

- A VPC is launched **within a region**. To span multiple zones for high availability, you create **one subnet per zone** within that region (e.g. 3 subnets across 3 zones for full zonal redundancy).
- Resources needing internet access (in a public subnet) need both an **external IP address** and a route to an internet gateway.
- Unlike AWS, **GCP does not require you to manually create an internet gateway** — it's already present with routing pre-configured, which the course calls out as a genuine convenience.

## Cloud NAT

- **Cloud NAT**: fully managed network address translation service for secure, scalable **outbound** connectivity — lets resources without a public IP reach the internet without themselves being reachable from it.
- Covers Compute Engine VMs, GKE clusters, Cloud Run (services and functions), App Engine (via serverless VPC access), and regional network endpoint groups (NEGs).
- Two variants: **public NAT** (internet connectivity for resources without public IPs) and **private NAT** (private-to-private communication across networks/VPCs).
- Positioned as architecturally cleaner than "traditional" NAT, which relies on intermediary proxy appliances (a potential bottleneck) — Cloud NAT instead assigns NAT IPs/port ranges directly to VMs without an intermediary hop.

## Cloud DNS

- Managed DNS service for publishing domain names globally without running your own DNS servers, using the same infrastructure Google uses internally.
- Supports **public zones** and **private zones**, plus inbound/outbound DNS forwarding for private zones (useful for hybrid on-premises + VPC setups).
- Managed via console, CLI, API, or SDK. Note: Google Domains (domain *registration*) has been discontinued — Cloud DNS today is comparable to Azure DNS in that you can *manage* records for a domain but not *purchase* the domain itself through it.

## Cloud VPN

- Securely connects on-premises (or other private) networks to a VPC using encrypted **IPsec tunnels**; one gateway encrypts, the peer gateway decrypts.
- **HA VPN** (High Availability): supports both IPv4 and IPv6 (dual- or single-stack), auto-assigned external IPs from a pool, BGP-only dynamic routing, active-active or active-passive topology, and a higher SLA due to built-in redundancy.
- **Classic VPN**: IPv6 not supported, external IP must be manually assigned, supports static *or* dynamic routing, single-interface topology only, lower SLA.
- Often paired with **Cloud Interconnect** for higher-bandwidth hybrid connectivity.

## Firewalls, tags, and policies

- **Firewall rules** manage allowed/denied traffic to and from network resources; applied at the network (VPC) level; include Google's default rules plus any custom rules you add. Rules are **stateful**.
- **Target tags = network tags** — genuinely the same underlying concept, just referenced by two different names depending on context (set on the VM as a "network tag," referenced on the firewall rule as a "target tag"). This dual-naming is called out explicitly as a recurring source of confusion — treat them as interchangeable.
- Rule configuration fields: **priority** (lower number = higher priority; default 1000; good practice to work in round increments like hundreds/thousands to leave room to reorder later), **direction** (ingress or egress), **action** (allow or deny), a **match** (by IP range, tag, service account, protocol/port — e.g. TCP port 22 for SSH), and a **target** (defaults to all instances in the network, or can be scoped to specific target tags / service accounts).
- **Three levels of firewall policy**, despite only two creation buttons in the console ("create a policy" vs. "create a rule"):
  1. **Organization firewall policies** — apply at the org level.
  2. **Folder / hierarchical firewall policies** — apply at a folder level and below.
  3. **VPC firewall rules** — apply to one specific VPC.
- Rebranded in 2021 as **Cloud Next Generation Firewall (NGFW)** — "firewalls" as a standalone product became "firewall policies" under the NGFW umbrella; the course uses "firewalls" and "firewall policies" interchangeably with NGFW.
- **NGFW tiers**: **Essentials** (standard policies/rules); **Standard** adds FQDN objects and geolocation-based filtering rules, plus Google threat-intelligence-backed rules; **Enterprise** adds Layer 7 security and signature-based IPS/IDS.
- Practical note from a hands-on SSH-access walkthrough: the default network's built-in SSH-allow rule may not apply to your specific traffic — you often need to add an explicit ingress rule allowing TCP/22 scoped to your own IP (`/32`) or appropriate target tag before SSH access will work.

## VPC Network Peering

- Enables private, secure connections **between two VPC networks** without requiring public IPs or routing over the public internet.
- Traffic flows over Google's private network backbone; supports peering **across regions**; each VPC keeps its own separate administrative boundary; optimized for low-latency, high-throughput communication; avoids public-internet egress costs.
- Common use cases: connecting on-premises data centers into cloud VPCs for hybrid setups, securely sharing resources across multiple projects, and isolating dev/test/prod environments while still allowing controlled data sharing between them.

## Exam-relevant takeaways

- Launch target is always a **subnet**, never the VPC directly.
- Public vs. private subnet = a matter of whether resources in it get external IPs, not a distinct configuration flag.
- One subnet per zone is the standard pattern for multi-zone HA within a region.
- No manual internet gateway setup needed on GCP (unlike AWS) — a likely exam distractor point when comparing platforms.
- Cloud NAT = managed **outbound** internet access for private resources; public vs. private NAT variants.
- HA VPN vs. Classic VPN: HA VPN supports IPv6, auto-assigned IPs, BGP-only routing, active-active/passive, higher SLA — likely a direct comparison question.
- Target tags and network tags are the same thing — don't overthink the terminology.
- Firewall policy has three levels: organization → folder (hierarchical) → VPC — know the hierarchy direction.
- NGFW tiers (Essentials/Standard/Enterprise) gate specific capabilities like FQDN/geolocation filtering (Standard) and Layer 7 IPS/IDS (Enterprise).
- VPC Peering = private cross-VPC connectivity without public IPs, each side keeping its own admin boundary — distinct from Shared VPC or hybrid connectivity via VPN/Interconnect.

See also: [[16-Load-Balancing]], [[19-Kubernetes-Core-Concepts]], [[21-Infrastructure-as-Code]]
