/* Auto-generated from chapters/*.md — tables only, zero prose.
   Regenerate with scripts/build-refs.py after editing chapters. */
const REF_TABLES = [
{
"t": "gcp-interfaces",
"c": "01-Course-and-Exam-Overview",
"s": "Exam logistics",
"h": "<table class=\"ref-table\"><thead><tr><th>Detail</th><th>Value</th></tr></thead><tbody><tr><td>Passing score</td><td>~70% (informal; aim higher since exact cutoff can vary with question scaling)</td></tr><tr><td>Number of questions</td><td>50–60</td></tr><tr><td>Format</td><td>Multiple choice, multiple answer</td></tr><tr><td>Duration</td><td>120 minutes (allow 150 min seat time for check-in, NDA, feedback)</td></tr><tr><td>Delivery</td><td>In-person or online proctored via <b>Criterion / Web Assessor</b> (not Pearson VUE)</td></tr><tr><td>Validity</td><td>3 years before recertification (separate, narrower recert exam exists)</td></tr><tr><td>No penalty for wrong answers</td><td>Guess if unsure</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "03-IAM-Fundamentals",
"s": "Policy architecture, in practice",
"h": "<table class=\"ref-table\"><thead><tr><th>Limit</th><th>Value</th></tr></thead><tbody><tr><td>IAM policies per resource</td><td>Exactly 1</td></tr><tr><td>Members per policy</td><td>Up to 1,500 (or 250 Google Groups)</td></tr><tr><td>Policy change propagation time</td><td>Up to 7 minutes</td></tr><tr><td>Conditional role bindings per policy</td><td>Up to 100</td></tr><tr><td>Logical operators per conditional binding</td><td>Up to 12</td></tr><tr><td>Bindings for the same role + same member</td><td>Max 20</td></tr></tbody></table>"
},
{
"t": "apis-quotas-billing",
"c": "04-APIs-and-Quotas",
"s": "Quota types, and quota vs. budget",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th>Quota</th><th>Budget alert</th></tr></thead><tbody><tr><td>What it does</td><td><b>Hard-stops</b> resource creation / API calls</td><td><b>Notifies</b> when spend crosses a threshold</td></tr><tr><td>Stops spending?</td><td>Yes, by preventing provisioning</td><td><b>No</b> — it is purely a notification</td></tr><tr><td>Use for</td><td>Containing runaway provisioning from a bug or compromise</td><td>Financial visibility and forecasting</td></tr></tbody></table>"
},
{
"t": "apis-quotas-billing",
"c": "06-Billing",
"s": "Billing account vs. payment profile — the key distinction",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th>Cloud Billing Account</th><th>Payment Profile</th></tr></thead><tbody><tr><td>Scope</td><td>Google Cloud-specific</td><td>All Google services (Ads, Play, Cloud, phone service, etc.)</td></tr><tr><td>Managed at</td><td>Google Cloud Console</td><td>payments.google.com</td></tr><tr><td>Tracks</td><td>Costs/charges/credits for linked projects</td><td>Payment instruments (cards, bank accounts), invoices, tax/identity info</td></tr><tr><td>Relationship</td><td>One payment profile → can have <b>multiple</b> billing accounts</td><td>One profile can fund several billing accounts</td></tr><tr><td>Currency</td><td>Single currency per billing account</td><td>N/A</td></tr><tr><td>Output</td><td>One invoice per billing account</td><td>Document/invoice center across all Google services</td></tr></tbody></table>"
},
{
"t": "apis-quotas-billing",
"c": "06-Billing",
"s": "Billing IAM roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td>Billing Account Creator</td><td>Create new self-serve billing accounts</td></tr><tr><td>Billing Account Administrator</td><td>Manage (not create) billing accounts</td></tr><tr><td>Billing Account User</td><td>Link projects to billing accounts</td></tr><tr><td>Billing Account Viewer</td><td>View cost info/transactions</td></tr><tr><td>Project Billing Manager</td><td>Link/unlink a project to/from a billing account</td></tr><tr><td>Billing Account Cost Manager</td><td>View and export cost information</td></tr></tbody></table>"
},
{
"t": "app-engine",
"c": "08-App-Engine",
"s": "Standard vs. Flexible — the exam-critical comparison",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th><b>Standard</b></th><th><b>Flexible</b></th></tr></thead><tbody><tr><td>Model</td><td>Serverless compute, sandboxed</td><td>Fully managed containers</td></tr><tr><td>Startup time</td><td>Seconds</td><td>Minutes</td></tr><tr><td>Underlying infra</td><td>No visible container — you upload code</td><td>Docker containers running on Compute Engine VMs</td></tr><tr><td>Best for</td><td>Sudden traffic spikes, rapid autoscaling</td><td>Predictable/consistent traffic</td></tr><tr><td>Language support</td><td>Specific supported language <b>versions</b> only</td><td>Any language version, or fully custom runtime</td></tr><tr><td>Minimum instances</td><td>Can scale to <b>zero</b></td><td>Must have <b>at least one instance running</b></td></tr><tr><td>Pricing basis</td><td>Per-hour (instance hours)</td><td>vCPU + memory + disk</td></tr><tr><td>SSH access</td><td><b>No</b> SSH debugging</td><td><b>Yes</b>, SSH-able</td></tr><tr><td>Background processes</td><td>Not supported</td><td>Supported</td></tr></tbody></table>"
},
{
"t": "app-engine",
"c": "08-App-Engine",
"s": "Scaling types — automatic, basic, manual",
"h": "<table class=\"ref-table\"><thead><tr><th>Mode</th><th>Behaviour</th><th>Key settings</th></tr></thead><tbody><tr><td><b>Automatic</b></td><td>Creates and removes instances based on request rate, latency, and other signals; can scale to zero</td><td><code>min_instances</code>, <code>max_instances</code>, <b><code>min_idle_instances</code></b> (warm spare instances always kept ready), <code>max_idle_instances</code>, <code>target_cpu_utilization</code>, <code>target_throughput_utilization</code>, <code>max_concurrent_requests</code></td></tr><tr><td><b>Basic</b></td><td>Creates an instance when a request arrives, shuts it down when idle; cheapest for intermittent traffic, higher latency</td><td><code>idle_timeout</code>, <code>max_instances</code></td></tr><tr><td><b>Manual</b></td><td>A fixed number of instances runs continuously, regardless of load</td><td><code>instances</code></td></tr></tbody></table>"
},
{
"t": "cloud-run-functions",
"c": "09-Cloud-Run-and-Functions",
"s": "Cloud Run vs. Cloud Functions — the practical differences",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th>Cloud Run</th><th>Cloud Functions</th></tr></thead><tbody><tr><td>What you deploy</td><td>Any container image, any language/runtime</td><td>A single function, limited language list</td></tr><tr><td>Custom executables/system libraries</td><td>Supported</td><td>Not supported</td></tr><tr><td>Max request timeout</td><td>Up to 60 minutes</td><td>Up to 9 minutes</td></tr><tr><td>Concurrency per instance</td><td>Multiple concurrent requests by default</td><td>One request at a time</td></tr></tbody></table>"
},
{
"t": "cloud-run-functions",
"c": "09-Cloud-Run-and-Functions",
"s": "Event triggers, in more detail",
"h": "<table class=\"ref-table\"><thead><tr><th>Event</th><th>Fires when</th></tr></thead><tbody><tr><td><code>google.cloud.storage.object.v1.finalized</code> (<b>object finalize</b>)</td><td>A new object is written, or an existing one is overwritten — the standard \"process each upload\" trigger</td></tr><tr><td><code>...object.v1.deleted</code></td><td>An object is deleted (or a version is removed)</td></tr><tr><td><code>...object.v1.archived</code></td><td>A live version becomes non-current (versioned buckets)</td></tr><tr><td><code>...object.v1.metadataUpdated</code></td><td>Object metadata changes</td></tr></tbody></table>"
},
{
"t": "managed-databases",
"c": "10-Managed-Databases",
"s": "Exam-relevant comparison",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th>Cloud SQL</th><th>Spanner</th><th>Firestore</th></tr></thead><tbody><tr><td>Data model</td><td>Relational (MySQL/Postgres/SQL Server)</td><td>Relational-on-NoSQL, globally consistent</td><td>NoSQL document (MongoDB-like)</td></tr><tr><td>Scale</td><td>Vertical + read replicas</td><td>Horizontal, global</td><td>Horizontal, real-time</td></tr><tr><td>Management overhead</td><td>Highest (you manage the instance/VM)</td><td>Low (fully managed)</td><td>Low (fully managed)</td></tr><tr><td>Cost</td><td>Most cost-effective</td><td>Most expensive</td><td>Usage-based, generally cheap for small workloads</td></tr><tr><td>Best fit</td><td>Traditional relational workloads, cost-sensitive</td><td>Global-scale, strongly-consistent transactional apps</td><td>Real-time apps, mobile/web-first apps, flexible schema</td></tr></tbody></table>"
},
{
"t": "bigtable-alloydb-storage",
"c": "11-AlloyDB-Bigtable-FileStorage",
"s": "Bigtable",
"h": "<table class=\"ref-table\"><thead><tr><th>Replication setup</th><th>Availability SLA</th></tr></thead><tbody><tr><td>Single cluster (1 zone)</td><td>99.9%</td></tr><tr><td>Multi-cluster routing, 2 clusters</td><td>99.99%</td></tr><tr><td>Multi-cluster routing, clusters across 3+ regions</td><td>99.999%</td></tr></tbody></table>"
},
{
"t": "block-storage",
"c": "13-Block-Storage",
"s": "Hyperdisk types (general purpose → specialized)",
"h": "<table class=\"ref-table\"><thead><tr><th>Type</th><th>Best for</th></tr></thead><tbody><tr><td>Hyperdisk Balanced (+ HA variant)</td><td>General-purpose enterprise applications</td></tr><tr><td>Hyperdisk Extreme</td><td>High-end database workloads (e.g. SAP HANA)</td></tr><tr><td>Hyperdisk ML</td><td>ML workloads needing large-scale data access</td></tr><tr><td>Hyperdisk Throughput</td><td>Cost-sensitive/analytical workloads under ~600 Mbps throughput needs</td></tr></tbody></table>"
},
{
"t": "block-storage",
"c": "13-Block-Storage",
"s": "Persistent Disk types (relative performance, low → high)",
"h": "<table class=\"ref-table\"><thead><tr><th>Type</th><th>Relative performance (course's rough framing)</th><th>Best for</th></tr></thead><tbody><tr><td>Standard (HDD-backed)</td><td>Baseline</td><td>Cost-sensitive, throughput-optimized, non-boot data drives</td></tr><tr><td>Balanced</td><td>~18x standard</td><td>General-purpose enterprise apps; best price/GB</td></tr><tr><td>SSD</td><td>~90x standard</td><td>Performance-sensitive, business-critical apps; best price/IOPS</td></tr><tr><td>Extreme</td><td>Highest</td><td>High-end database workloads (e.g. SAP HANA)</td></tr></tbody></table>"
},
{
"t": "compute-engine",
"c": "14-Compute-Engine-VM-Config",
"s": "Machine series/types",
"h": "<table class=\"ref-table\"><thead><tr><th>Family</th><th>Optimized for</th><th>Typical use cases</th></tr></thead><tbody><tr><td><b>General-purpose</b></td><td>Balanced price/performance</td><td>Web/app serving, databases, dev environments, microservices</td></tr><tr><td><b>Memory-optimized</b></td><td>Very high memory-to-CPU ratio</td><td>In-memory analytics, large in-memory DBs (e.g. SAP HANA)</td></tr><tr><td><b>Compute-optimized</b></td><td>Very high per-core performance</td><td>HPC, EDA, gaming servers, video transcoding, single-threaded apps</td></tr><tr><td><b>Accelerator-optimized</b></td><td>Attached GPUs/TPUs</td><td>ML training/inference, massively parallel/HPC workloads</td></tr></tbody></table>"
},
{
"t": "compute-engine",
"c": "14-Compute-Engine-VM-Config",
"s": "Availability policy and deletion protection",
"h": "<table class=\"ref-table\"><thead><tr><th>Setting</th><th>What it actually does</th></tr></thead><tbody><tr><td><b>Automatic restart</b> (availability policy)</td><td>Compute Engine automatically restarts the VM after a <b>crash or host-reported error</b> — i.e. a non-user-initiated stop. On by default for standard VMs. This is the answer for \"restart the VM automatically if the system crashes.\"</td></tr><tr><td><b>On host maintenance</b></td><td>What happens during <b>planned Google maintenance</b>: <code>MIGRATE</code> (default — live migration, no reboot) or <code>TERMINATE</code> (the VM is stopped, then restarted if automatic restart is on). Changing this to TERMINATE <i>increases</i> downtime; it is not a crash-recovery feature.</td></tr><tr><td><b>Deletion protection</b></td><td>A flag on the instance that makes <code>delete</code> calls fail until it is cleared. The targeted, recommended answer for \"prevent accidental deletion of a specific VM.\" It has no effect on crashes, and it's per-instance — unlike a project-wide IAM deny, which is blunt and disruptive.</td></tr></tbody></table>"
},
{
"t": "load-balancing",
"c": "16-Load-Balancing",
"s": "Network Endpoint Groups (NEGs) — backends beyond instance groups",
"h": "<table class=\"ref-table\"><thead><tr><th>NEG type</th><th>Backends it represents</th></tr></thead><tbody><tr><td><b>Serverless NEG</b></td><td>Cloud Run, Cloud Functions, or App Engine services</td></tr><tr><td><b>Zonal NEG</b> (<code>GCE_VM_IP_PORT</code>)</td><td>Specific VM IP:port pairs — used for container-native load balancing straight to GKE Pods</td></tr><tr><td><b>Internet NEG</b></td><td>An external backend outside Google Cloud, addressed by FQDN or IP</td></tr><tr><td><b>Hybrid connectivity NEG</b></td><td>On-premises or other-cloud backends reachable over Interconnect/VPN</td></tr><tr><td><b>Private Service Connect NEG</b></td><td>A published PSC service as a backend</td></tr></tbody></table>"
},
{
"t": "gke-kubernetes",
"c": "18-GKE-Fundamentals",
"s": "Cluster and workload autoscaling — which knob for which symptom",
"h": "<table class=\"ref-table\"><thead><tr><th>Symptom</th><th>Mechanism</th></tr></thead><tbody><tr><td>More traffic than current replicas can serve</td><td><b>Horizontal Pod Autoscaler</b> (more Pod replicas)</td></tr><tr><td>Pods' CPU/memory requests don't match real usage</td><td><b>Vertical Pod Autoscaler</b> (resize requests/limits)</td></tr><tr><td>Pods are Pending because no node has room</td><td><b>Cluster Autoscaler</b> (add/remove nodes in a pool, e.g. 4→40)</td></tr><tr><td>Pending Pods need a shape no existing node pool provides</td><td><b>Node Auto-Provisioning</b> (create a whole new node pool)</td></tr></tbody></table>"
},
{
"t": "gke-kubernetes",
"c": "19-Kubernetes-Core-Concepts",
"s": "Service types — the four values of `spec.type`",
"h": "<table class=\"ref-table\"><thead><tr><th>Type</th><th>Reachable from</th><th>Typical use</th></tr></thead><tbody><tr><td><b>ClusterIP</b> (default)</td><td>Inside the cluster only</td><td>Internal service-to-service calls — the answer for \"backend API must not be reachable from the internet\" and for \"service A must reliably call service B even as B's Pods are rescheduled\"</td></tr><tr><td><b>NodePort</b></td><td>Outside, via <code><NodeIP>:<30000–32767></code></td><td>Rarely used directly; the building block underneath LoadBalancer</td></tr><tr><td><b>LoadBalancer</b></td><td>The internet (or the VPC, if annotated internal)</td><td>Publishing a frontend — on GKE this provisions a Google Cloud load balancer automatically</td></tr><tr><td><b>ExternalName</b></td><td>N/A — returns a CNAME</td><td>Aliasing an external DNS name into the cluster</td></tr></tbody></table>"
},
{
"t": "vpc-networking",
"c": "20-VPC-Networking",
"s": "Shared VPC vs. VPC Peering — centralised vs. federated",
"h": "<table class=\"ref-table\"><thead><tr><th></th><th><b>Shared VPC</b></th><th><b>VPC Network Peering</b></th></tr></thead><tbody><tr><td>Model</td><td>One <b>host project</b> owns the network; <b>service projects</b> attach to it and launch resources into its subnets</td><td>Two independent VPCs exchange routes</td></tr><tr><td>Administration</td><td><b>Centralised</b> — one network team controls subnets, routes, and firewall policy for everyone</td><td><b>Decentralised</b> — each VPC keeps its own subnets and firewall rules</td></tr><tr><td>Transitivity</td><td>N/A (single network)</td><td><b>Non-transitive</b> — A↔B and B↔C does not give A↔C</td></tr><tr><td>Address ranges</td><td>Single coherent address plan</td><td>Ranges must not overlap between peers</td></tr><tr><td>Scope</td><td>Projects within the same organization</td><td>Any two VPCs, including across organizations</td></tr></tbody></table>"
},
{
"t": "infrastructure-as-code",
"c": "21-Infrastructure-as-Code",
"s": "Command reference for both tools",
"h": "<table class=\"ref-table\"><thead><tr><th>Command</th><th>Purpose</th></tr></thead><tbody><tr><td><code>gcloud deployment-manager deployments create NAME --config config.yaml</code></td><td>Create a new deployment from a config</td></tr><tr><td><code>gcloud deployment-manager deployments update NAME --config config.yaml</code></td><td><b>Apply an updated configuration to an existing deployment</b>, in place and without recreating unchanged resources — the answer for \"roll out config changes to production with no service interruption\"</td></tr><tr><td><code>... create/update NAME --config config.yaml --preview</code></td><td>Stage the change without committing it, so you can inspect how interdependent resources would be created/updated. Commit with a follow-up <code>update NAME</code> (no config), or discard with <code>delete</code>. <b>This is the fastest way to confirm a complex template's dependencies resolve before touching the project.</b></td></tr><tr><td>`gcloud deployment-manager resources list \\</td><td>describe`</td><td>Inspect the resources belonging to a deployment</td></tr><tr><td><code>gcloud deployment-manager deployments delete NAME</code></td><td>Tear the deployment down</td></tr></tbody></table>"
},
{
"t": "infrastructure-as-code",
"c": "21-Infrastructure-as-Code",
"s": "Command reference for both tools",
"h": "<table class=\"ref-table\"><thead><tr><th>Command</th><th>Purpose</th></tr></thead><tbody><tr><td><code>terraform init</code></td><td>Download providers/modules, initialise the working directory and backend</td></tr><tr><td><code>terraform plan</code></td><td><b>Preview exactly what will change</b> — no resources are touched</td></tr><tr><td><code>terraform apply</code></td><td>Execute the plan</td></tr><tr><td><code>terraform destroy</code></td><td>Tear everything in the state down</td></tr><tr><td><code>terraform fmt</code> / <code>validate</code></td><td>Format and syntax/consistency check</td></tr></tbody></table>"
},
{
"t": "vm-manager-access",
"c": "22-Compute-Access-and-Disk-Management",
"s": "Snapshots",
"h": "<table class=\"ref-table\"><thead><tr><th>Type</th><th>Relative speed (course's own empirical observation, not officially documented)</th><th>Redundancy</th><th>Deleted with source disk?</th></tr></thead><tbody><tr><td>Standard</td><td>Tens of minutes</td><td>Yes</td><td>No — persists independently</td></tr><tr><td>Instant</td><td>Seconds to minutes</td><td>No</td><td><b>Yes</b> — tied to the source disk's lifecycle</td></tr><tr><td>Archive</td><td>Tens of minutes to hours</td><td>Yes</td><td>No — persists independently</td></tr></tbody></table>"
},
{
"t": "cloud-storage",
"c": "23-Cloud-Storage",
"s": "Storage classes",
"h": "<table class=\"ref-table\"><thead><tr><th>Class</th><th>Best for</th><th>Minimum storage duration</th><th>Access cost pattern</th></tr></thead><tbody><tr><td><b>Standard</b></td><td>Frequently accessed data, general/web app use, high-performance workloads</td><td>None</td><td>No retrieval cost; highest at-rest cost</td></tr><tr><td><b>Nearline</b></td><td>Data accessed ~once a month or less; backups</td><td>30 days</td><td>Cheaper at-rest than Standard; some retrieval cost</td></tr><tr><td><b>Coldline</b></td><td>Rarely accessed data; disaster recovery backups</td><td>90 days</td><td>Cheaper at-rest than Nearline, higher retrieval cost</td></tr><tr><td><b>Archive</b></td><td>Data accessed ~once a year or less; long-term compliance retention (e.g. 7-year accounting records)</td><td>365 days</td><td>Lowest at-rest cost, <b>no SLA / zero availability guarantee</b>, slowest retrieval, highest retrieval cost</td></tr></tbody></table>"
},
{
"t": "cloud-storage",
"c": "23-Cloud-Storage",
"s": "Choosing a storage class and lifecycle plan",
"h": "<table class=\"ref-table\"><thead><tr><th>Access pattern</th><th>Class</th><th>Minimum duration</th></tr></thead><tbody><tr><td>Frequent / active</td><td>Standard</td><td>none</td></tr><tr><td>~Monthly (backups, recent archives)</td><td>Nearline</td><td>30 days</td></tr><tr><td>~Quarterly (DR backups, \"read a few times a year\")</td><td>Coldline</td><td>90 days</td></tr><tr><td>~Yearly or less (compliance retention, 7–11 year records)</td><td>Archive</td><td>365 days</td></tr></tbody></table>"
},
{
"t": "cloud-identity-iam-ops",
"c": "25-Cloud-Identity-and-IAM-Operations",
"s": "IAM vs. ACLs — direct comparison",
"h": "<table class=\"ref-table\"><thead><tr><th>Dimension</th><th>IAM</th><th>ACLs</th></tr></thead><tbody><tr><td>Granularity</td><td>Project-level and bucket-level</td><td>Object-level</td></tr><tr><td>Ease of management</td><td>Centralized, easier to manage</td><td>Decentralized, gets complex at scale</td></tr><tr><td>Recommendation</td><td>Recommended for most use cases</td><td>Legacy support only — not recommended</td></tr><tr><td>Permission model</td><td>Role-based: basic, predefined, custom</td><td>Entry-based: permission + scope pairs</td></tr><tr><td>Inheritance</td><td>Inherited hierarchically (org → folder → project → resource)</td><td>No inheritance</td></tr></tbody></table>"
},
{
"t": "advanced-networking",
"c": "27-Advanced-Networking-and-Connectivity",
"s": "Hybrid connectivity options — choosing between them",
"h": "<table class=\"ref-table\"><thead><tr><th>Option</th><th>Reaches</th><th>Typical capacity</th><th>Encrypted by default</th><th>Chosen when</th></tr></thead><tbody><tr><td><b>Cloud VPN</b> (HA VPN / Classic VPN)</td><td>Your VPC, over the <b>public internet</b></td><td>~3 Gbps per tunnel (aggregate with multiple tunnels)</td><td><b>Yes</b> — IPsec</td><td>Fast, cheap, low-maintenance private connectivity; encryption is a hard requirement; bandwidth needs are modest</td></tr><tr><td><b>Dedicated Interconnect</b></td><td>Your VPC, over a <b>direct physical cross-connect</b> to Google</td><td>10 or 100 Gbps circuits, bundled up to 8 (80–200 Gbps)</td><td><b>No</b> (add MACsec or VPN over Interconnect)</td><td>Very high, predictable throughput and <b>consistently low latency</b>; you can colocate equipment in a Google peering facility</td></tr><tr><td><b>Partner Interconnect</b></td><td>Your VPC, via a <b>service provider's</b> network</td><td>50 Mbps – 50 Gbps per attachment</td><td>No</td><td>You can't reach a Google colocation facility, or need less than a full 10 Gbps circuit; latency is less predictable because of the extra hop</td></tr><tr><td><b>Direct / Carrier Peering</b></td><td>Google's <b>public APIs and services only</b> — <i>not</i> your VPC's private ranges</td><td>Varies</td><td>No</td><td>Optimising access to Google public endpoints; never the answer for private VPC connectivity</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Naming: console display name vs. programmatic ID",
"h": "<table class=\"ref-table\"><thead><tr><th>Console display name</th><th>Programmatic ID</th></tr></thead><tbody><tr><td>Viewer / Editor / Owner</td><td><code>roles/viewer</code>, <code>roles/editor</code>, <code>roles/owner</code></td></tr><tr><td>BigQuery Data Viewer</td><td><code>roles/bigquery.dataViewer</code></td></tr><tr><td>Storage Object Viewer</td><td><code>roles/storage.objectViewer</code></td></tr><tr><td>Compute Instance Admin (v1)</td><td><code>roles/compute.instanceAdmin.v1</code></td></tr><tr><td>Logs Configuration Writer</td><td><code>roles/logging.configWriter</code></td></tr><tr><td>Security Reviewer</td><td><code>roles/iam.securityReviewer</code></td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "BigQuery roles — the single most-tested family",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>What it actually grants</th><th>Common exam framing</th></tr></thead><tbody><tr><td><code>roles/bigquery.dataViewer</code></td><td>Read dataset/table <b>metadata and data</b>; can run queries against data it can read</td><td><b>The default correct answer</b> for \"analysts must view and query data but not modify it\"</td></tr><tr><td><code>roles/bigquery.dataEditor</code></td><td>dataViewer + create/update/delete tables and data</td><td>Wrong when the requirement says \"must not modify or delete\"</td></tr><tr><td><code>roles/bigquery.dataOwner</code></td><td>dataEditor + manage access on the dataset</td><td>Excessive for any read-only scenario</td></tr><tr><td><code>roles/bigquery.jobUser</code></td><td>Run jobs/queries <b>only</b> — grants <i>no</i> access to any data</td><td>Classic distractor: alone, the user can start a query but can't read any table</td></tr><tr><td><code>roles/bigquery.user</code></td><td>jobUser + create datasets + read metadata</td><td>Broader than dataViewer — allows creating resources, so it fails a strict read-only requirement</td></tr><tr><td><code>roles/bigquery.resourceViewer</code></td><td>View <b>metadata only</b> (dataset/table structure), not table contents</td><td>Distractor against dataViewer — can't actually query the data</td></tr><tr><td><code>roles/bigquery.admin</code></td><td>Full control over BigQuery</td><td>Only correct if the scenario genuinely asks for administration</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Cloud Storage roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/storage.objectViewer</code></td><td>Read objects and list bucket contents — nothing else</td></tr><tr><td><code>roles/storage.objectCreator</code></td><td><b>Create new objects only</b> — cannot read, list, overwrite, or delete</td></tr><tr><td><code>roles/storage.objectAdmin</code></td><td>Full control over objects (read, write, overwrite, delete) — but not bucket settings</td></tr><tr><td><code>roles/storage.admin</code></td><td>Full control over buckets <i>and</i> objects, including IAM on them</td></tr><tr><td><code>roles/storage.legacyBucketReader</code> / <code>...Writer</code></td><td>ACL-era compatibility roles; not the modern answer</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Compute Engine roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/compute.viewer</code></td><td>Read-only view of Compute resources</td></tr><tr><td><code>roles/compute.instanceAdmin.v1</code></td><td>Full <b>instance lifecycle</b>: create, start, stop, delete, modify metadata/disks — but not networks/firewalls</td></tr><tr><td><code>roles/compute.admin</code></td><td>Everything in Compute Engine, including networks, firewalls, disks, images</td></tr><tr><td><code>roles/compute.networkAdmin</code></td><td>Networks, subnets, routes, VPN — but not firewall rules</td></tr><tr><td><code>roles/compute.securityAdmin</code></td><td>Firewall rules and SSL certificates</td></tr><tr><td><code>roles/compute.osLogin</code></td><td>OS-level SSH login via OS Login, <b>non-privileged</b></td></tr><tr><td><code>roles/compute.osAdminLogin</code></td><td>OS Login with <b>sudo/administrator</b> rights</td></tr><tr><td><code>roles/iap.tunnelResourceAccessor</code></td><td>IAP-Secured Tunnel User — permission to open an IAP TCP tunnel (see 27-Advanced-Networking-and-Connectivity)</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "IAM, security & audit roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/iam.serviceAccountUser</code></td><td>Act as / attach a service account (does <b>not</b> grant that SA's own permissions to you directly, but lets you run things as it)</td></tr><tr><td><code>roles/iam.serviceAccountTokenCreator</code></td><td>Mint short-lived tokens / impersonate a service account — required for generating <b>signed URLs</b> (see 23-Cloud-Storage)</td></tr><tr><td><code>roles/iam.serviceAccountAdmin</code></td><td>Create, delete, and manage service accounts</td></tr><tr><td><code>roles/iam.policyViewer</code></td><td><b>Read IAM policies/bindings only</b> — the precise answer for \"auditors must see who has what access, with no access to data\"</td></tr><tr><td><code>roles/iam.securityReviewer</code></td><td>View security-relevant configuration across many services — broader than policyViewer</td></tr><tr><td><code>roles/iam.organizationRoleAdmin</code></td><td>Manage custom roles at the org level</td></tr><tr><td><code>roles/cloudasset.viewer</code></td><td>Read Cloud Asset Inventory metadata — surfaces some policy data, but broader than policyViewer and not IAM-specific</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Logging & monitoring roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/logging.viewer</code> (Logs Viewer)</td><td>Read Admin Activity, System Event, and Policy Denied logs — <b>not</b> Data Access logs</td></tr><tr><td><code>roles/logging.privateLogViewer</code> (Private Logs Viewer)</td><td>The above <b>plus Data Access logs</b></td></tr><tr><td><code>roles/logging.logWriter</code></td><td>Write log entries (what agents/workloads need) — grants no read ability</td></tr><tr><td><code>roles/logging.configWriter</code></td><td><b>Create and manage log sinks, buckets, and exclusions</b></td></tr><tr><td><code>roles/logging.admin</code></td><td>Full Logging administration — too broad for a least-privilege answer</td></tr><tr><td><code>roles/monitoring.viewer</code> / <code>roles/monitoring.editor</code></td><td>Read / manage dashboards, alerting policies, uptime checks</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Pub/Sub roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/pubsub.publisher</code></td><td>Publish messages to a topic — nothing else</td></tr><tr><td><code>roles/pubsub.subscriber</code></td><td>Consume messages from a subscription</td></tr><tr><td><code>roles/pubsub.viewer</code></td><td>View topics/subscriptions and their config</td></tr><tr><td><code>roles/pubsub.editor</code></td><td>Create/manage topics and subscriptions</td></tr><tr><td><code>roles/pubsub.admin</code></td><td>Full control including IAM policy on topics/subscriptions</td></tr></tbody></table>"
},
{
"t": "iam",
"c": "30-Predefined-IAM-Role-Reference",
"s": "Database roles",
"h": "<table class=\"ref-table\"><thead><tr><th>Role</th><th>Grants</th></tr></thead><tbody><tr><td><code>roles/spanner.databaseUser</code></td><td>Read <b>and write</b> data, and update schemas, in Spanner databases</td></tr><tr><td><code>roles/spanner.viewer</code></td><td>View instances/databases and monitoring metadata — read-only, <b>cannot</b> modify schemas or data</td></tr><tr><td><code>roles/spanner.databaseAdmin</code></td><td>Create/drop databases, manage database IAM</td></tr><tr><td><code>roles/cloudsql.client</code></td><td>Connect to a Cloud SQL instance (includes <code>cloudsql.instances.connect</code>) — what the Cloud SQL Auth Proxy needs</td></tr><tr><td><code>roles/cloudsql.editor</code> / <code>roles/cloudsql.admin</code></td><td>Manage instances / full administration</td></tr><tr><td><code>roles/bigtable.user</code> / <code>roles/bigtable.reader</code> / <code>roles/bigtable.admin</code></td><td>Read+write data / read-only data / full administration</td></tr></tbody></table>"
},
{
"t": "gcp-interfaces",
"c": "31-gcloud-CLI-and-Command-Reference",
"s": "Named configurations — the multi-account/multi-project mechanism",
"h": "<table class=\"ref-table\"><thead><tr><th>Command</th><th>Purpose</th></tr></thead><tbody><tr><td><code>gcloud config configurations create NAME</code></td><td>Create a new named configuration</td></tr><tr><td><code>gcloud config configurations list</code></td><td>List all configurations, showing which is active</td></tr><tr><td><code>gcloud config configurations activate NAME</code></td><td>Switch the active configuration</td></tr><tr><td><code>gcloud config configurations describe NAME</code></td><td><b>Inspect a configuration without activating it</b> — the fewest-steps answer when you need to read settings for a config that isn't currently active</td></tr><tr><td><code>gcloud config configurations delete NAME</code></td><td>Remove one</td></tr></tbody></table>"
},
{
"t": "gcp-interfaces",
"c": "31-gcloud-CLI-and-Command-Reference",
"s": "GKE and `kubectl`",
"h": "<table class=\"ref-table\"><thead><tr><th>Command</th><th>Purpose</th></tr></thead><tbody><tr><td><code>kubectl config get-contexts</code></td><td>List every cluster/user/namespace context, marking the current one</td></tr><tr><td><code>kubectl config current-context</code></td><td>Show just the active context</td></tr><tr><td><code>kubectl config use-context NAME</code></td><td>Switch which cluster subsequent commands target</td></tr><tr><td><code>kubectl config view</code></td><td>Print the merged kubeconfig</td></tr></tbody></table>"
},
{
"t": "gcp-interfaces",
"c": "31-gcloud-CLI-and-Command-Reference",
"s": "Cloud Storage — `gcloud storage` and `gsutil`",
"h": "<table class=\"ref-table\"><thead><tr><th>Task</th><th><code>gsutil</code></th><th><code>gcloud storage</code></th></tr></thead><tbody><tr><td>Copy objects</td><td><code>gsutil cp</code> / <code>gsutil -m cp -r</code> (parallel)</td><td><code>gcloud storage cp</code></td></tr><tr><td>Sync a directory</td><td><code>gsutil rsync -r</code></td><td><code>gcloud storage rsync -r</code></td></tr><tr><td>Change storage class in place</td><td><code>gsutil rewrite -s nearline gs://bucket/**</code></td><td><code>gcloud storage objects update --storage-class=</code></td></tr><tr><td>Set lifecycle config</td><td><code>gsutil lifecycle set config.json gs://bucket</code></td><td><code>gcloud storage buckets update --lifecycle-file=</code></td></tr><tr><td>Generate a signed URL</td><td><code>gsutil signurl</code></td><td><code>gcloud storage sign-url</code></td></tr><tr><td>Grant IAM on a bucket</td><td><code>gsutil iam ch</code></td><td><code>gcloud storage buckets add-iam-policy-binding</code></td></tr></tbody></table>"
},
{
"t": "instance-groups",
"c": "32-Reliability-DR-and-Deployment-Strategies",
"s": "Failure domains — the ladder that decides most HA questions",
"h": "<table class=\"ref-table\"><thead><tr><th>Scope</th><th>Survives</th><th>Typical construction</th></tr></thead><tbody><tr><td><b>Zonal</b></td><td>Nothing above a single host failure</td><td>Single VM, zonal MIG, zonal PD, single-cluster Bigtable, zonal GKE cluster</td></tr><tr><td><b>Regional</b> (multi-zone)</td><td>Loss of one <b>zone</b></td><td>Regional MIG across zones, regional PD, Cloud SQL HA (standby in a second zone), regional GKE cluster, regional LB</td></tr><tr><td><b>Multi-region / global</b></td><td>Loss of an entire <b>region</b></td><td>Backends in ≥2 regions behind a <b>global</b> external LB, Spanner multi-region, multi-region Cloud Storage bucket, cross-region read replicas</td></tr></tbody></table>"
},
{
"t": "instance-groups",
"c": "32-Reliability-DR-and-Deployment-Strategies",
"s": "RTO and RPO",
"h": "<table class=\"ref-table\"><thead><tr><th>Pattern</th><th>Typical RTO</th><th>Typical RPO</th><th>Shape</th></tr></thead><tbody><tr><td>Backup & restore</td><td>Hours–days</td><td>Hours</td><td>Snapshots/exports to Cloud Storage; rebuild on demand</td></tr><tr><td>Cold standby</td><td>Hours</td><td>Minutes–hours</td><td>Infrastructure defined as code, data replicated, nothing running</td></tr><tr><td>Warm standby (active-passive)</td><td>Minutes</td><td>Minutes or better</td><td>Scaled-down environment running in the second region, continuous replication; scale up and cut over</td></tr><tr><td>Hot / active-active</td><td>Seconds–minutes</td><td>Near zero</td><td>Full capacity live in both regions behind a global LB</td></tr></tbody></table>"
},
{
"t": "instance-groups",
"c": "32-Reliability-DR-and-Deployment-Strategies",
"s": "Deployment strategies",
"h": "<table class=\"ref-table\"><thead><tr><th>Product</th><th>Canary / traffic-splitting mechanism</th></tr></thead><tbody><tr><td><b>App Engine</b></td><td>Deploy a new version to the same service, then split traffic by percentage (<code>--splits=v1=0.97,v2=0.03</code>). Splitting can be by IP, cookie, or random</td></tr><tr><td><b>Cloud Run</b></td><td>Every deploy creates an immutable <b>revision</b>; assign percentages across revisions, or use a <b>revision tag</b> to get a dedicated test URL before the revision takes any main traffic (see 09-Cloud-Run-and-Functions)</td></tr><tr><td><b>Managed instance group</b></td><td><code>rolling-action start-update</code> with surge/unavailable settings, or a second MIG as a new backend behind the LB</td></tr><tr><td><b>GKE</b></td><td>Deployment rolling update (<code>maxSurge</code>/<code>maxUnavailable</code> in the Deployment spec), or a second Deployment/Service weighted by an Ingress or service mesh</td></tr></tbody></table>"
}
];
