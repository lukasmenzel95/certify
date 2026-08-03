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

- **The VPC network itself is a global resource; its subnets are regional.** (Correction to how this is sometimes taught: you do *not* create a separate VPC per region — one VPC spans every region, and you add a subnet in each region you want to use. See "VPC and subnet scope" below for the addressing consequences.) A subnet covers all zones in its region, so resources in different zones of the same region share one subnet; the multi-zone HA pattern is spreading *instances* across zones, not creating one subnet per zone.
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

## VPC and subnet scope — the rule that decides most addressing questions

**A VPC network is a global resource; subnets are regional.** One VPC can therefore span every region, and you add a subnet in each region where you want to launch resources — a single VPC's subnets in `us-central1` and `asia-southeast2` belong to the same network. Two consequences the exam tests directly:

- **Subnet primary IP ranges must be unique across the entire VPC**, even for subnets in different regions. Creating a second subnet whose CIDR overlaps an existing one — in any region — fails. Given existing `10.10.0.0/18`, `10.20.0.0/18` and `10.30.0.0/18`, a valid new range is something disjoint like `10.40.0.0/18`; `10.10.32.0/19` is invalid because it sits *inside* `10.10.0.0/18`.
- Subnets are the unit of network segmentation: splitting one address block into per-tier ranges means **creating separate subnets**, not firewall rules (which don't allocate addresses), Shared VPC (which shares networks across projects), or VPC Service Controls (which is an API perimeter).

### Auto mode vs. custom mode

- **Auto mode** VPCs get one subnet per region automatically, from a fixed `10.128.0.0/9` range. Convenient, but the ranges are predictable and may collide with on-premises networks.
- **Custom mode** VPCs start empty; you create every subnet and choose every range. This is the recommended production setting and the mode assumed by most scenario questions.
- The **default network** in a new project is an auto-mode VPC with permissive default firewall rules (allow internal, allow SSH 22, RDP 3389, ICMP from anywhere).

### Expanding and extending address space

- A subnet's primary range can be **expanded in place** by lowering the prefix length (e.g. `/24` → `/23`), with no downtime and no need to recreate instances. This is the least-effort fix for "you have exhausted the IP range in your subnet," provided there's contiguous space to grow into. Ranges can never be shrunk.
- **Secondary IP ranges** on a subnet supply **alias IPs** — used for GKE Pod and Service ranges in VPC-native clusters, and for assigning additional IPs to a VM. They do **not** relieve exhaustion of the *primary* range, because VM primary interfaces draw from the primary range only.
- If there's no contiguous space to expand into and no alias range available, the fewest-steps workaround is a **new VPC peered** to the original, rather than a VPN (more setup) or migrating the workload.

## Static IP addresses

- **Ephemeral** addresses are released when the resource is deleted (or, for external IPs, when the VM is stopped). **Static (reserved)** addresses persist independently and can be reattached.
- **Static external IP** — reserve one so a public endpoint survives VM replacement, so DNS never needs to change when a server crashes or is replaced. `--global` for a global load balancer frontend, regional otherwise. Reserved-but-unattached external IPs are billed, and they count against the regional `IN_USE_ADDRESSES` quota.
- **Static internal IP** — reserve a *specific* RFC 1918 address in a subnet (`gcloud compute addresses create --region --subnet --addresses=10.150.2.33`) and assign it to a VM. This is the answer whenever a client is **hardcoded to an internal IP** (a licensing server, an appliance): the address then survives stop/start and can be reattached to a replacement VM in the same subnet. Cloud NAT doesn't help — it only provides a stable *outbound* address — and a private address can never be reserved as an external IP.

## Firewall rules: implied rules, evaluation, and best practice

- Every VPC has two **implied rules** that cannot be deleted: **implied allow egress** to anywhere, and **implied deny ingress** from anywhere. Everything you write layers on top of those, which is why a service is unreachable until you add an explicit ingress allow rule.
- Rules are evaluated by **priority** (0–65535, lower wins; default 1000). The first match wins; deny beats allow only if it has the better priority.
- Rules are **stateful** — return traffic for an allowed connection is automatically permitted.
- Scope rules with **target tags** or **target service accounts** rather than "all instances in the network." Google's recommended practice — and the correct exam answer — is to put a common **network tag** on the specific VMs and write one ingress rule targeting that tag with the required protocol/ports (e.g. `tcp:8080` for the app and `tcp:3389` for RDP). Service-account-based targeting is even stronger where available, since tags can be added by anyone who can edit an instance.
- Direction matters: inbound access requires an **ingress** rule; an egress rule is the wrong direction and is a common distractor.
- **Firewall Insights** (Network Intelligence Center) reports unused and overly permissive rules — see [[27-Advanced-Networking-and-Connectivity]].

## Shared VPC vs. VPC Peering — centralised vs. federated

Both give private, internal-IP connectivity without the public internet, but they answer different governance requirements:

| | **Shared VPC** | **VPC Network Peering** |
|---|---|---|
| Model | One **host project** owns the network; **service projects** attach to it and launch resources into its subnets | Two independent VPCs exchange routes |
| Administration | **Centralised** — one network team controls subnets, routes, and firewall policy for everyone | **Decentralised** — each VPC keeps its own subnets and firewall rules |
| Transitivity | N/A (single network) | **Non-transitive** — A↔B and B↔C does not give A↔C |
| Address ranges | Single coherent address plan | Ranges must not overlap between peers |
| Scope | Projects within the same organization | Any two VPCs, including across organizations |

"VMs in different projects must talk over internal IPs **and** the network team needs central control of subnets and firewall policy" → **Shared VPC**. "Two VPCs in different projects/regions need private connectivity while each keeps its own administrative boundary" → **VPC Peering**. Neither extends to on-premises — that requires Cloud VPN or Interconnect.

## Cloud DNS details

- **Public zones** publish records to the internet over Google's global anycast network; **private zones** resolve only inside the VPC networks you associate with them. "Internal names like `api.corp.example` that resolve only within the VPC" → a **private zone** with A records to internal IPs. "Users worldwide must reach `example.com`" → a **public zone**.
- **DNSSEC** can be enabled on a public managed zone to cryptographically sign records, protecting resolvers against spoofing and cache poisoning. It is the answer to "low-latency global resolution *and* protection from spoofing" — Cloud CDN and load balancers protect HTTP traffic, not DNS.
- Record types to recognise: **A/AAAA** (name → IP — the standard way to expose VMs or load balancer frontends by name), **CNAME** (alias), **MX**, **TXT** (also used for domain-ownership verification when setting up Cloud Identity), **NS**, **SRV**.
- Compute Engine also provides **internal DNS** automatically (`instance.zone.c.project.internal`), but it resolves only inside the VPC and is not usable for public access.
- **Forwarding zones** and **DNS peering** handle hybrid resolution between on-premises resolvers and Cloud DNS.
- **Cloud Domains** is a registrar (buying/managing the domain); it is not authoritative DNS hosting — you still need a Cloud DNS public zone to serve records.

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

- **VPC = global, subnet = regional.** Subnet primary ranges must be unique across the *entire* VPC, including across regions — overlapping CIDRs are the usual cause of a failed subnet creation.
- A subnet's primary range can be **expanded in place** (lower the prefix) — the least-effort fix for IP exhaustion. Secondary ranges supply alias IPs (GKE Pods) and don't relieve primary-range exhaustion; with no contiguous space, a peered second VPC is the fewest-steps workaround.
- Reserve a **static internal IP** whenever a client hardcodes an address; reserve a **static external IP** so a public endpoint survives VM replacement without a DNS change.
- Implied rules: **deny all ingress, allow all egress**. Scope custom rules to network tags or service accounts, not "all instances," and remember inbound access needs an **ingress** rule.
- **Shared VPC** = one host project, centralised subnets and firewall policy for many service projects. **VPC Peering** = two independent VPCs, each keeping its own administration, and non-transitive. Neither reaches on-premises.
- Cloud DNS: **private zone** for internal-only names, **public zone** (optionally with **DNSSEC**) for internet-facing ones; Cloud Domains is a registrar, not authoritative DNS.

See also: [[16-Load-Balancing]], [[19-Kubernetes-Core-Concepts]], [[21-Infrastructure-as-Code]]
