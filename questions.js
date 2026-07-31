/*
  GCP Associate Cloud Engineer — Question Bank
  - "official" questions are the real Google-published ACE sample questions
    (verbatim scenario + options), with answers/explanations written by Claude.
  - "custom" questions are original, written in the same scenario style,
    covering topics from the knowledge-hub chapters.
  - "origin" (optional) notes where a third-party practice question came from
    (e.g. "ExamTopics", "certificationexams.pro") so it can be displayed in
    the UI. These are paraphrased, not verbatim, per each site's terms.
  Schema:
  {
    id, tags: [topicSlug...], type: "single"|"multi"|"truefalse",
    official: bool, origin: string (optional), question, options: [...],
    answer: [indices], explanation
  }
*/
const QUESTION_BANK = [

// ============ OFFICIAL GOOGLE SAMPLE QUESTIONS ============
{
  id:"off-01", tags:["iam"], type:"single", official:true,
  question:"Your organization plans to migrate its financial transaction data to Google Cloud. Auditors need to view the data and run reports in BigQuery, but they are not allowed to modify the data. You want to apply the principle of least privilege and follow Google-recommended practices. What should you do?",
  options:[
    "Assign roles/bigquery.dataViewer to the individual auditors.",
    "Create a group for auditors and assign roles/viewer to them.",
    "Create a group for auditors, and assign roles/bigquery.dataViewer to them.",
    "Assign a custom role to each auditor that allows view-only access to BigQuery."
  ],
  answer:[2],
  explanation:"Google-recommended practice is to manage access through groups, not individual users, and to use the narrowest predefined role that fits — roles/bigquery.dataViewer grants read-only access without the broader project-wide roles/viewer. Individual grants (A) and per-user custom roles (D) both fail the 'manage via groups' best practice and add maintenance overhead."
},
{
  id:"off-02", tags:["iam"], type:"single", official:true,
  question:"You are managing your company's first Google Cloud project. Project leads, developers, and internal testers will participate in the project, which includes sensitive information. You need to ensure that only specific members of the development team have access to sensitive information. You want to assign the appropriate IAM roles that also require the least amount of maintenance. What should you do?",
  options:[
    "Assign a basic role to each user.",
    "Create groups. Assign a basic role to each group, and then assign users to groups.",
    "Create groups. Assign a Custom role to each group, including those who should have access to sensitive data. Assign users to groups.",
    "Create groups. Assign an IAM Predefined role to each group as required, including those who should have access to sensitive data. Assign users to groups."
  ],
  answer:[3],
  explanation:"Predefined roles are curated, fine-grained, and require no ongoing maintenance the way custom roles do (custom roles must be manually kept in sync with new permissions/APIs). Combined with groups instead of per-user grants, predefined roles are the lowest-maintenance way to scope access precisely."
},
{
  id:"off-03", tags:["cloud-operations","cloud-storage"], type:"single", official:true,
  question:"You are responsible for monitoring all configuration changes to your Cloud Storage and Firestore resources in real-time. For each change, you need to invoke a security script that will verify the compliance of the change in near real-time. You want to accomplish this with minimal setup. What should you do?",
  options:[
    "Create a logging sink to export the audit logs to BigQuery. Modify the security script to read from BigQuery. Schedule the security script to run in a Cloud Run function daily through Cloud Scheduler.",
    "Use Cloud Storage and Firestore triggers to invoke the security script hosted in Cloud Run functions.",
    "Use a Python script to get audit logs from Cloud Logging, analyze them, and invoke the security script.",
    "Redirect your data-changing queries to an App Engine application that performs all resource changes and call the security script from the application."
  ],
  answer:[1],
  explanation:"Cloud Storage and Firestore both support native event triggers that invoke a function directly and immediately when a resource changes — no BigQuery export, no daily schedule, no custom polling script. This is the minimal-setup, near-real-time path."
},
{
  id:"off-04", tags:["bigquery-pubsub","instance-groups"], type:"single", official:true,
  question:"Your application needs to process a significant rate of transactions. The rate of transactions exceeds the processing capabilities of a single virtual machine (VM). You want to spread transactions across multiple servers in a managed instance group in real time and in the most cost-effective manner. Which Google Cloud product should the transactions be sent to?",
  options:["BigQuery","Cloud SQL","Pub/Sub","Bigtable"],
  answer:[2],
  explanation:"Pub/Sub is the asynchronous messaging layer built for exactly this: publish transaction events to a topic, and let many subscriber VMs in the MIG pull and process them in parallel. BigQuery and Bigtable are storage/analytics engines, not a distribution mechanism for real-time processing across workers."
},
{
  id:"off-05", tags:["vpc-networking","advanced-networking"], type:"single", official:true,
  question:"Your team needs to directly connect your on-premises servers to several VMs inside of a Virtual Private Cloud (VPC). You want to set up a fast and secure network connection with minimal maintenance and cost. What should you do?",
  options:[
    "Set up Dedicated Interconnect.",
    "Set up Cloud VPN.",
    "Assign a public IP address to each VM, and assign a strong password to each one.",
    "Start a Compute Engine VM, install OpenVPN, and create a direct tunnel to each on-premises server."
  ],
  answer:[1],
  explanation:"Cloud VPN gives an encrypted IPsec tunnel over the public internet with minimal setup/cost — Dedicated Interconnect is faster but requires a physical cross-connect and far more cost/lead time, which the scenario doesn't call for. Public IPs with passwords (C) and a hand-rolled OpenVPN box (D) are neither secure nor low-maintenance."
},
{
  id:"off-06", tags:["cloud-storage"], type:"single", official:true,
  question:"You are implementing Cloud Storage for your organization. You need to follow your organization's policies, which include: 1) Archive data older than one year. 2) Delete data older than 5 years. 3) Use standard storage for all other data. You want to implement these guidelines automatically and in the simplest manner available. What should you do?",
  options:[
    "Set up Object Lifecycle management policies.",
    "Run a script daily. Copy data that is older than one year to an archival bucket, and delete five-year-old data.",
    "Run a script daily. Set storage class to ARCHIVE for data that is older than one year, and delete five-year-old data.",
    "Set up default storage class for three buckets named: STANDARD, ARCHIVE, DELETED. Use a script to move the data in the appropriate bucket when its condition matches your company guidelines."
  ],
  answer:[0],
  explanation:"Object Lifecycle Management rules do exactly this automatically — age-based conditions triggering a 'set storage class' or 'delete' action — with no custom scripts or scheduled jobs required."
},
{
  id:"off-07", tags:["bigtable-alloydb-storage"], type:"single", official:true,
  question:"You are creating an application that requires data storage of up to 10 petabytes (PB). The application must support high-speed, real-time reads and writes of time series data with a schema that may change over time. You want to use the most economical solution for data storage. What should you do?",
  options:[
    "Store the data in Spanner and the changing schema field data in Cloud Storage as JSON files.",
    "Store the data in Cloud Storage and cache the data with Cloud CDN.",
    "Store the data in Bigtable.",
    "Store the data in BigQuery and the changing schema field data in a JSON column."
  ],
  answer:[2],
  explanation:"Bigtable is purpose-built for petabyte-scale, low-latency, high-throughput time-series data with a flexible wide-column schema — exactly this profile. Spanner and BigQuery are more expensive for this use case and don't naturally fit schema-flexible time-series writes at this rate."
},
{
  id:"off-08", tags:["gke-kubernetes"], type:"single", official:true,
  question:"You have created two Kubernetes Deployment resources in a Google Kubernetes Engine (GKE) cluster. The first Deployment is a backend service. The second Deployment is a frontend service. You want to ensure that there is no interruption in communication between your frontend and backend Deployment Pods if they are updated or the Deployment is scaled up or down. What should you do?",
  options:[
    "Create a Kubernetes Service that groups the Pods in the backend service, and configure the frontend Pods to communicate through that service.",
    "Create a DNS entry with a fixed IP address that the frontend service can use to reach the backend service.",
    "Assign static internal IP addresses that the frontend service can use to reach the backend Pods.",
    "Assign static external IP addresses that the frontend service can use to reach the backend Pods."
  ],
  answer:[0],
  explanation:"Pod IPs are ephemeral by design — a Kubernetes Service exists specifically to give a set of Pods a stable, load-balanced address that survives scaling and rescheduling. Static IPs per Pod (C, D) don't work because Pods are recreated with new IPs."
},
{
  id:"off-09", tags:["cloud-run-functions","gke-kubernetes"], type:"single", official:true,
  question:"You are responsible for the employee management service for your global company. The service will add, update, delete, and list home addresses. Each of these operations is implemented by a Docker container microservice. The processing load can vary from low to very high. You want to deploy the service on Google Cloud for scalability and minimal administration. What should you do?",
  options:[
    "Deploy your Docker containers on Cloud Run.",
    "Start each Docker container as a managed instance group.",
    "Deploy your Docker containers on Google Kubernetes Engine (GKE).",
    "Combine the four microservices into one Docker image, and deploy it to the App Engine instance."
  ],
  answer:[0],
  explanation:"Cloud Run runs any container, autoscales (including to zero) based on request volume, and requires no cluster or infrastructure management — the best fit for 'scalability with minimal administration.' GKE (C) works but demands far more operational overhead than the scenario calls for."
},
{
  id:"off-10", tags:["vpc-networking"], type:"single", official:true,
  question:"You provide a service on the internet. You have a server and an IP address where the application is located. You do not want to have to change the IP address on your DNS server if your server crashes or is replaced. You also want to avoid downtime and deliver a solution for minimal cost and setup. What should you do?",
  options:[
    "Create a script that updates the IP address in the DNS server when the server crashes or is replaced.",
    "Reserve a static internal IP address, and update the DNS server.",
    "Reserve a static external IP address, and update the DNS server.",
    "Use the Bring Your Own IP (BYOIP) method to use your own IP address."
  ],
  answer:[2],
  explanation:"A reserved static external IP survives instance replacement — you re-attach the same address to a replacement VM, so DNS never needs to change. Internal IPs (B) aren't reachable from the internet, and BYOIP (D) is unnecessary complexity for this goal."
},
{
  id:"off-11", tags:["infrastructure-as-code"], type:"single", official:true,
  question:"Your team is building the development, test, and production environments for your application deployment in Google Cloud. You need to efficiently deploy and manage these environments and ensure that they are consistent. You want to follow Google-recommended practices. What should you do?",
  options:[
    "Create a Cloud Shell script that uses gcloud commands to deploy the environments.",
    "Create one Terraform configuration for all environments. Parameterize the differences between environments.",
    "For each environment, create a Terraform configuration. Use them for repeated deployment. Reconcile the templates periodically.",
    "Use the Google Cloud Terraform blueprint modules to create one deployment template that will work for all environments, and deploy with Terraform."
  ],
  answer:[3],
  explanation:"Google's recommended IaC practice is Terraform using curated, reusable modules (like the Cloud Foundation Toolkit blueprints) rather than hand-rolled scripts (A), fully separate per-environment configs that drift apart (C), or a single unparameterized config."
},
{
  id:"off-12", tags:["vpc-networking"], type:"single", official:true,
  question:"You receive an error message when you try to start a new VM: \"You have exhausted the IP range in your subnet.\" Your network administrator shared that the CIDR prefix length being used in your subnet can be decreased. You want to resolve the error with the least amount of effort. What should you do?",
  options:[
    "Create a new subnet and start your VM there.",
    "Expand the CIDR range in your subnet, and restart the VM that issued the error.",
    "Create another subnet, and move several existing VMs into the new subnet.",
    "Restart the VM using exponential backoff until the VM starts successfully."
  ],
  answer:[1],
  explanation:"GCP subnets support expanding their primary IP range in place (lowering the CIDR prefix length, e.g. /24 → /23) without recreating the subnet — the least-effort fix. Creating a new subnet or migrating VMs is more work for the same result."
},
{
  id:"off-13", tags:["vpc-networking"], type:"single", official:true,
  question:"You are running several related applications on Compute Engine virtual machine (VM) instances. You want to follow Google-recommended practices and expose each application through a DNS name. What should you do?",
  options:[
    "Use the Compute Engine internal DNS service to assign DNS names to your VM instances, and make the names known to your users.",
    "Assign each VM instance an alias IP address range, and then make the internal DNS names public.",
    "Assign Google Cloud routes to your VM instances, assign DNS names to the routes, and make the DNS names public.",
    "Create A records in Cloud DNS for your VM IP addresses."
  ],
  answer:[3],
  explanation:"Cloud DNS is Google's managed, recommended service for publishing public DNS records. Internal DNS (A) isn't reachable by external users, and routes (C) aren't a DNS mechanism at all."
},
{
  id:"off-14", tags:["apis-quotas-billing","cloud-operations"], type:"single", official:true,
  question:"You are charged with optimizing Google Cloud resource consumption. Specifically, you need to investigate the resource consumption charges and present a summary of your findings. You want to do it in the most efficient way possible. What should you do?",
  options:[
    "Rename resources to reflect the owner and purpose. Write a Python script to analyze resource consumption.",
    "Attach labels to resources to reflect the owner and purpose. Export Cloud Billing data into BigQuery, and analyze it with Looker Studio.",
    "Rename resources to reflect the owner and purpose. Export Cloud Billing data into BigQuery, and analyze it with Looker Studio.",
    "Create a script to analyze resource usage based on the project to which the resources belong. In this script, use the IAM accounts and services accounts that control given resources."
  ],
  answer:[1],
  explanation:"Labels (not renames) are the standard mechanism for tagging resources by owner/purpose for cost attribution, and BigQuery billing export + Looker Studio is Google's built-in, no-code path to analysis and reporting — far more efficient than a custom script."
},
{
  id:"off-15", tags:["bigquery-pubsub"], type:"single", official:true,
  question:"You are creating an environment for researchers to run ad hoc SQL queries. The researchers work with large quantities of data. Although they will use the environment for an hour a day on average, the researchers need access to the functional environment at any time during the day. You need to deliver a cost-effective solution. What should you do?",
  options:[
    "Store the data in Bigtable, and run SQL queries provided by Bigtable schema.",
    "Store the data in BigQuery, and run SQL queries in BigQuery.",
    "Create a Dataproc cluster, store the data in HDFS storage, and run SQL queries in Spark.",
    "Create a Dataproc cluster, store the data in Cloud Storage, and run SQL queries in Spark."
  ],
  answer:[1],
  explanation:"BigQuery is serverless and billed by storage plus bytes-scanned-per-query — there's no cluster to keep running, so an environment used only ~1 hour/day costs nothing the rest of the time. A standing Dataproc cluster (C, D) bills for provisioned infrastructure whether it's queried or not."
},
{
  id:"off-16", tags:["gke-kubernetes"], type:"single", official:true,
  question:"You are migrating your workload from on-premises Kubernetes to Google Cloud. You want to minimize migration, operational, and infrastructure costs. What should you do?",
  options:["Configure GKE Autopilot.","Configure GKE Standard.","Configure GKE Enterprise.","Configure GKE fleet management."],
  answer:[0],
  explanation:"Autopilot removes node management entirely and bills per Pod rather than for provisioned node capacity — the lowest operational and infrastructure overhead of the four options. GKE Enterprise and fleet management add capability (and cost) for multi-cluster governance, which isn't the stated need here."
},
{
  id:"off-17", tags:["cloud-operations"], type:"single", official:true,
  question:"Your company recently launched a new application, and you need to ensure that the application is working correctly with optimal performance. You also need to monitor the number of third-party licenses used by your system. You want a dashboard to display system status and issue alerts for slow performance or application unavailability. You need to implement the solution with minimal cost and effort. What should you do?",
  options:[
    "Run your application using managed instance groups and set up health indicators to measure performance speed and page availability.",
    "Use Cloud Monitoring dashboards, install custom Cloud Monitoring agents for third-party licenses, and set up license count as additional alerts.",
    "Set up the application to send alerts on pages being slow or unavailable, send these alerts to Pub/Sub, and configure Pub/Sub to send the alerts to you.",
    "Configure Pub/Sub to measure page performance and availability, and to issue alerts when necessary."
  ],
  answer:[1],
  explanation:"Cloud Monitoring already provides dashboards and alerting policies out of the box; a custom metric via the Ops Agent/Monitoring agent is the standard way to feed in a non-standard signal like third-party license counts. Pub/Sub (C, D) is a messaging service, not a monitoring/alerting product."
},
{
  id:"off-18", tags:["cloud-storage","advanced-networking"], type:"single", official:true,
  question:"You are migrating your on-premises data platform to Google Cloud. You need to migrate 2 PB of data from on-premises to Google Cloud. Your on-premises environment has a bandwidth limit of 100 Mbps that can be increased to 1000 Mbps through third-party network providers. You want to follow Google-recommended practices for the most cost-effective, and fastest way to implement the migration. What should you do?",
  options:[
    "Set up Partner Interconnect and transfer the data by using Private Service Connect.",
    "Obtain a Transfer Appliance, copy the data to it, and ship it to Google.",
    "Set up Dedicated Interconnect and transfer the data by using Private Service Connect.",
    "Divide your data between 100 computers, and upload each data portion to a Cloud Storage bucket. Run a script to merge the uploads together."
  ],
  answer:[1],
  explanation:"At 2 PB, even a 1000 Mbps upgraded link would take months; Transfer Appliance physically ships the data and is both faster and cheaper than building out new network capacity for a one-time migration. Interconnect options (A, C) are ongoing network products, not sized for a single bulk migration."
},
{
  id:"off-19", tags:["apis-quotas-billing"], type:"single", official:true,
  question:"You are setting up billing for your project. You want to prevent excessive consumption of resources due to an error or malicious attack and prevent billing spikes or surprises. What should you do?",
  options:[
    "Set up budgets and alerts in your project.",
    "Set up quotas for the resources that your project will be using.",
    "Set up a spending limit on the credit card used in your billing account.",
    "Label all resources according to best practices, regularly export the billing reports, and analyze them with BigQuery."
  ],
  answer:[1],
  explanation:"Budgets and alerts (A) only notify you after spend happens — they don't stop consumption. Quotas are the mechanism that actually caps resource usage before it can run away, which is what 'prevent excessive consumption' requires."
},
{
  id:"off-20", tags:["bigquery-pubsub","cloud-operations"], type:"multi", official:true,
  question:"Your company uses BigQuery to store and analyze data. Upon submitting your query in BigQuery, the query fails with a quotaExceeded error. You need to diagnose the issue causing the error. (Choose 2)",
  options:[
    "Use the INFORMATION_SCHEMA views to analyze the underlying issue.",
    "Search errors in Cloud Audit Logs to analyze the issue.",
    "View errors in Cloud Monitoring to analyze the issue.",
    "Configure Cloud Trace to analyze the issue.",
    "Use BigQuery BI Engine to analyze the issue."
  ],
  answer:[0,2],
  explanation:"BigQuery's INFORMATION_SCHEMA views expose job/quota metadata directly, and Cloud Monitoring surfaces BigQuery quota-usage metrics and errors — both are purpose-built for diagnosing this. Cloud Trace is for latency, and BI Engine is a query-acceleration layer, not a diagnostics tool."
},

// ============ CUSTOM: RESOURCE HIERARCHY & ORG POLICY (3) ============
{
  id:"c-rh-01", tags:["resource-hierarchy"], type:"single", official:false,
  question:"Your company's Google Cloud organization has separate folders for each business unit, and each business unit has its own set of projects. You need to enforce a constraint that blocks external IP addresses on all VMs across the entire company, with the least repeated configuration. Where should you apply the organization policy constraint?",
  options:["On every individual VM instance","On every project","On the folder for each business unit","At the organization node"],
  answer:[3],
  explanation:"Organization policies inherit down the resource hierarchy (org → folder → project → resource). Applying the constraint once at the organization node covers every folder and project underneath it, avoiding repeated configuration."
},
{
  id:"c-rh-02", tags:["resource-hierarchy"], type:"single", official:false,
  question:"A finance team needs its own billing boundary and administrative isolation from the rest of engineering, but both teams' projects should still inherit the same baseline security policies from the top of the hierarchy. What is the best way to model this?",
  options:[
    "Put finance and engineering projects directly under the organization with no folders.",
    "Create separate folders for Finance and Engineering under the organization, each with their own projects.",
    "Put all projects, regardless of team, into a single folder.",
    "Give the finance team Owner role on the organization node."
  ],
  answer:[1],
  explanation:"Folders are the grouping mechanism between org and project — separate folders per team give each its own administrative boundary while still inheriting shared organization-level policy."
},
{
  id:"c-rh-03", tags:["resource-hierarchy"], type:"truefalse", official:false,
  question:"True or False: A Google Cloud resource can inherit organization policy constraints from more than one folder at the same time if the hierarchy is structured as a tree.",
  options:["True","False"],
  answer:[1],
  explanation:"False. The resource hierarchy is a strict tree — every project belongs to exactly one folder (or the org directly), and every folder has exactly one parent, so inheritance always follows a single path upward."
},

// ============ CUSTOM: IAM (5) ============
{
  id:"c-iam-01", tags:["iam"], type:"single", official:false,
  question:"You need to grant a contractor temporary access to restart Compute Engine VMs, but only between 8 AM and 6 PM on weekdays, and only for a specific project. What is the Google-recommended way to implement this restriction?",
  options:[
    "Create a custom role and manually revoke it every evening.",
    "Attach an IAM condition with a time-based expression to the role binding.",
    "Use a basic Editor role and trust the contractor to only work those hours.",
    "Create a new service account that is deleted every evening and recreated every morning."
  ],
  answer:[1],
  explanation:"IAM Conditions support time-window expressions attached directly to a role binding — access is only granted while the condition evaluates true, with no manual toggling needed."
},
{
  id:"c-iam-02", tags:["iam"], type:"single", official:false,
  question:"Which principal type would you use to grant literally anyone on the internet, authenticated or not, read access to objects in a public Cloud Storage bucket?",
  options:["allAuthenticatedUsers","allUsers","A Google Group","A Cloud Identity domain"],
  answer:[1],
  explanation:"allUsers means the literal public internet, no authentication required. allAuthenticatedUsers still requires the requester to be signed in with some Google identity — a common exam distractor pair."
},
{
  id:"c-iam-03", tags:["iam"], type:"single", official:false,
  question:"A security team wants to scope an IAM Condition so that a role binding only applies to resources carrying a specific organization-level tag, without listing every resource by name. What feature makes this possible?",
  options:["Secure tags","Access Context Manager","Resource labels","VPC Service Controls"],
  answer:[0],
  explanation:"Secure tags are access-controlled key/value resources attached to org/folder/project nodes that can be referenced directly inside an IAM Condition expression, letting a binding target 'everything tagged X' instead of an explicit resource list."
},
{
  id:"c-iam-04", tags:["iam"], type:"single", official:false,
  question:"Basic roles (Owner, Editor, Viewer) cannot be combined with which IAM feature?",
  options:["Resource hierarchy inheritance","IAM Conditions","Audit logging","Group-based assignment"],
  answer:[1],
  explanation:"IAM Conditions cannot be attached to basic/primitive roles — only predefined and custom roles support conditional bindings. This is a specific, testable limitation."
},
{
  id:"c-iam-05", tags:["iam"], type:"single", official:false,
  question:"Your organization wants to prevent any Google account from outside its own domain from ever being added as an IAM principal on any project. Which control enforces this?",
  options:[
    "The iam.allowedPolicyMemberDomains organization policy constraint",
    "A custom IAM role with no permissions",
    "Deleting the Owner role from all projects",
    "VPC Service Controls perimeter"
  ],
  answer:[0],
  explanation:"iam.allowedPolicyMemberDomains restricts which domains can even be added as members of an IAM policy in the first place — a guardrail against accidental grants to outside accounts."
},

// ============ CUSTOM: SERVICE ACCOUNTS (3) ============
{
  id:"c-sa-01", tags:["service-accounts"], type:"single", official:false,
  question:"A Compute Engine VM needs to call the Cloud Storage API. What is the Google-recommended way for the application on the VM to authenticate, avoiding any exported key files?",
  options:[
    "Attach a service account directly to the VM instance.",
    "Generate a JSON key for a service account and copy it onto the VM.",
    "Hardcode a username and password in the application config.",
    "Use the developer's personal Google account credentials."
  ],
  answer:[0],
  explanation:"Attaching a service account to the VM lets the metadata server supply short-lived credentials automatically — no key file ever needs to be generated, copied, or rotated by hand."
},
{
  id:"c-sa-02", tags:["service-accounts"], type:"single", official:false,
  question:"What is the naming convention risk associated with a Compute Engine default service account that a security review would typically flag?",
  options:[
    "It cannot be deleted under any circumstance.",
    "It is granted the broad Editor role on the project by default.",
    "It automatically expires after 90 days.",
    "It can only be used by App Engine, not Compute Engine."
  ],
  answer:[1],
  explanation:"The default service account created when an API is first enabled is historically granted the Editor role project-wide — a common security-review finding, since it violates least privilege out of the box."
},
{
  id:"c-sa-03", tags:["service-accounts"], type:"single", official:false,
  question:"An application running outside Google Cloud (e.g., on another provider) needs to call Google Cloud APIs using a service account's identity. What must be provisioned for this, that is NOT needed for a workload running on Compute Engine itself?",
  options:[
    "A service account key or workload identity federation setup","An IAM predefined role","A VPC network","A Cloud NAT gateway"
  ],
  answer:[0],
  explanation:"Workloads running on GCP-native compute can just attach a service account to the resource. Workloads running elsewhere need either an exported key (higher risk, avoid if possible) or workload identity federation to assume the service account's identity without a long-lived key."
},

// ============ CUSTOM: APIs, QUOTAS & BILLING (4) ============
{
  id:"c-aq-01", tags:["apis-quotas-billing"], type:"single", official:false,
  question:"You want an automatic email sent to your finance team whenever a project's spend reaches 50%, 90%, and 100% of its monthly forecast, without actually stopping any resources. What should you configure?",
  options:["A quota on Compute Engine API","A budget with threshold alert rules","An organization policy constraint","A committed use discount"],
  answer:[1],
  explanation:"Budgets with threshold-based alert rules are exactly this notification mechanism — they inform stakeholders at defined spend percentages but do not themselves cap or stop consumption."
},
{
  id:"c-aq-02", tags:["apis-quotas-billing"], type:"single", official:false,
  question:"A batch job unexpectedly tries to create thousands of VM instances due to a bug in a retry loop. Which control would have actually stopped resource creation before it became a large bill?",
  options:["A billing budget alert","A resource quota on Compute Engine instances","Cloud Audit Logs","A committed use discount"],
  answer:[1],
  explanation:"Quotas are enforced at the API level and physically block requests once a limit is hit — the only option here that prevents the runaway creation rather than just reporting on cost after the fact."
},
{
  id:"c-aq-02b", tags:["apis-quotas-billing"], type:"single", official:false,
  question:"Which of the following must happen before your project can use the Cloud SQL Admin API for the first time?",
  options:[
    "The API must be explicitly enabled for the project.",
    "A support ticket must be filed with Google.",
    "The organization must upgrade to a paid support tier.",
    "A quota increase request must be approved."
  ],
  answer:[0],
  explanation:"Every Google Cloud API must be explicitly enabled per project before it can be called — this is separate from and a prerequisite to any quota consideration."
},
{
  id:"c-aq-03", tags:["apis-quotas-billing"], type:"single", official:false,
  question:"You want to analyze historical Cloud Billing data with complex SQL joins across projects and label dimensions. What is the recommended path?",
  options:[
    "Manually export the console billing report to CSV each month.",
    "Enable Cloud Billing export to BigQuery and query it there.",
    "Use Cloud Monitoring dashboards.",
    "Ask Google Support for a custom report."
  ],
  answer:[1],
  explanation:"BigQuery billing export is the standard mechanism for detailed, queryable, SQL-analyzable billing history — pairs naturally with Looker Studio or any BI tool afterward."
},

// ============ CUSTOM: GCP INTERFACES (3) ============
{
  id:"c-gi-01", tags:["gcp-interfaces"], type:"single", official:false,
  question:"You need to run a one-off gcloud command against a project but don't have the SDK installed locally and can't install anything on your current machine. What is the fastest option?",
  options:["Cloud Shell","Deploy a new Compute Engine VM","Install Terraform","Use the mobile app only"],
  answer:[0],
  explanation:"Cloud Shell provides a pre-authenticated, browser-based shell with gcloud and other tools already installed — no local setup needed at all."
},
{
  id:"c-gi-02", tags:["gcp-interfaces"], type:"single", official:false,
  question:"Which Google Cloud interface is best suited for embedding infrastructure provisioning directly into an automated CI/CD pipeline, without any human clicking through screens?",
  options:["The Cloud Console UI","The gcloud CLI / client libraries / Terraform","The mobile app","Cloud Shell Editor"],
  answer:[1],
  explanation:"CI/CD automation calls for programmatic, scriptable interfaces — gcloud, client libraries, or Terraform — rather than any UI-driven tool, which by definition requires a human."
},
{
  id:"c-gi-03", tags:["gcp-interfaces"], type:"truefalse", official:false,
  question:"True or False: The Google Cloud console can show you the equivalent gcloud command or Terraform snippet for many resources you configure manually through the UI.",
  options:["True","False"],
  answer:[0],
  explanation:"True — this 'equivalent command' feature is a handy way to capture infrastructure-as-code without hand-writing it while still using the console for initial setup."
},

// ============ CUSTOM: APP ENGINE (3) ============
{
  id:"c-ae-01", tags:["app-engine"], type:"single", official:false,
  question:"A team is deploying a simple HTTP application in a fully supported runtime and wants requests to scale from zero automatically during idle periods to minimize cost. Which App Engine environment fits best?",
  options:["App Engine Flexible","App Engine Standard","Neither — use GKE","Neither — use a sole-tenant node"],
  answer:[1],
  explanation:"Standard environment can scale to zero and has fast cold starts, ideal for spiky/idle-heavy HTTP workloads on a supported runtime. Flexible always keeps at least one instance running."
},
{
  id:"c-ae-02", tags:["app-engine"], type:"single", official:false,
  question:"A background worker needs a custom Linux runtime with system libraries not available in any App Engine Standard sandbox, and must support long-running background processes. Which environment is required?",
  options:["App Engine Standard","App Engine Flexible","Cloud Functions","None — App Engine cannot do this"],
  answer:[1],
  explanation:"Flexible environment runs your app inside a Docker container on Compute Engine VMs, supporting any custom runtime, system libraries, and background processes — none of which Standard's sandbox permits."
},
{
  id:"c-ae-03", tags:["app-engine"], type:"single", official:false,
  question:"You want to gradually roll out a new App Engine version to 10% of traffic before a full cutover. What App Engine feature enables this?",
  options:["Application versioning with traffic splitting","A new project","A separate App Engine application","Cloud Load Balancing exclusively"],
  answer:[0],
  explanation:"App Engine natively supports deploying multiple versions and splitting traffic between them by percentage — the built-in mechanism for canary rollouts, no external load balancer required."
},

// ============ CUSTOM: CLOUD RUN & FUNCTIONS (5) ============
{
  id:"c-cr-01", tags:["cloud-run-functions"], type:"single", official:false,
  question:"You deployed a new revision of a Cloud Run service and want to test it with real production traffic on a dedicated URL before it receives any percentage of the main traffic split. What should you use?",
  options:["A revision tag","A new Cloud Run service","A separate project","Cloud CDN"],
  answer:[0],
  explanation:"Tags assign a human-readable label to a specific revision and give it its own unique test URL, independent from the percentage-based traffic split on the main service URL."
},
{
  id:"c-cr-02", tags:["cloud-run-functions"], type:"single", official:false,
  question:"A newly deployed Cloud Run revision is causing errors in production. What is the fastest way to recover, without a new deployment?",
  options:[
    "Re-split traffic back to 100% on the previous known-good revision.",
    "Roll back by deleting the Cloud Run service and recreating it.",
    "Manually edit the container image tag in Artifact Registry.",
    "Restart all running containers."
  ],
  answer:[0],
  explanation:"Old revisions aren't deleted automatically — rolling back is just re-splitting traffic to 100% on the prior revision, which is immediate and doesn't require deploying anything new."
},
{
  id:"c-cr-02b", tags:["cloud-run-functions"], type:"single", official:false,
  question:"Which invocation method for Cloud Run is best suited to running a nightly cleanup job on a fixed cron-style schedule?",
  options:["Cloud Scheduler","Cloud Tasks","Eventarc","WebSockets"],
  answer:[0],
  explanation:"Cloud Scheduler securely fires an HTTP request to the service on a defined schedule — the standard 'cron job' trigger for Cloud Run. Cloud Tasks is for asynchronous, on-demand enqueued work, not time-based schedules."
},
{
  id:"c-cr-03", tags:["cloud-run-functions"], type:"single", official:false,
  question:"A team needs to deploy a workload that requires an arbitrary system library not bundled with any managed language runtime, and expects request processing to occasionally take up to 45 minutes. Which serverless option fits, and why?",
  options:[
    "Cloud Functions, because it supports custom executables",
    "Cloud Run, because it supports any container and up to a 60-minute timeout",
    "Cloud Functions, because its 9-minute timeout is sufficient",
    "App Engine Standard, because it scales to zero"
  ],
  answer:[1],
  explanation:"Cloud Functions caps out at a 9-minute timeout and disallows custom executables/system libraries; Cloud Run supports any container image (so any system library) and timeouts up to 60 minutes."
},
{
  id:"c-cr-04", tags:["cloud-run-functions"], type:"single", official:false,
  question:"Your company already uses Firebase heavily and a developer wants to write a function with a local emulator experience integrated into the Firebase CLI. Which product should they use?",
  options:["Cloud Run","Firebase Functions","App Engine Flexible","Compute Engine"],
  answer:[1],
  explanation:"Firebase Functions run on the same underlying platform as Cloud Functions but are authored/deployed through the Firebase console/CLI and use the Firebase local emulator — the natural choice for an already-Firebase-centric team."
},

// ============ CUSTOM: COMPUTE ENGINE (5) ============
{
  id:"c-ce-01", tags:["compute-engine"], type:"single", official:false,
  question:"A workload needs 6 vCPUs and 64 GB of memory — a ratio that doesn't match any predefined machine type cleanly, and the team doesn't want to pay for unused vCPU or memory. What should they use?",
  options:["A sole-tenant node","A custom machine type","A preemptible VM","App Engine Flexible"],
  answer:[1],
  explanation:"Custom machine types (available on E2, N2, N2D, and N1) let you pick the exact vCPU/memory combination instead of rounding up to the nearest predefined shape."
},
{
  id:"c-ce-02", tags:["compute-engine"], type:"single", official:false,
  question:"During routine Google-side host maintenance, what happens to a standard-provisioned Compute Engine VM by default?",
  options:[
    "It is forcibly rebooted.",
    "It is transparently live-migrated to another host in the same zone.",
    "It is stopped until maintenance completes.",
    "It is deleted and must be manually recreated."
  ],
  answer:[1],
  explanation:"Live migration is the default behavior — the VM moves to another host with no reboot required, unlike Spot/Preemptible VMs which can simply be reclaimed."
},
{
  id:"c-ce-03", tags:["compute-engine"], type:"single", official:false,
  question:"A batch analytics workload can tolerate interruption and needs the lowest possible compute cost. Which discount mechanism fits best?",
  options:["Sustained-use discount","Committed-use discount","Spot VM pricing","Reserved capacity"],
  answer:[2],
  explanation:"Spot VMs offer the deepest discount (up to ~80% off) precisely because they can be reclaimed at any time — appropriate only for fault-tolerant, interruptible workloads like batch analytics."
},
{
  id:"c-ce-04", tags:["compute-engine"], type:"single", official:false,
  question:"Which Compute Engine machine family should you choose for an in-memory SAP HANA style database with a very high memory-to-vCPU ratio?",
  options:["General-purpose","Memory-optimized","Compute-optimized","Accelerator-optimized"],
  answer:[1],
  explanation:"Memory-optimized machine types are specifically built for high memory-to-CPU ratio workloads like large in-memory databases (e.g. SAP HANA)."
},
{
  id:"c-ce-05", tags:["compute-engine"], type:"single", official:false,
  question:"An organization wants to restrict which VM images can be used to create boot disks across every project, allowing only their own hardened base images. What should they configure?",
  options:["A Trusted Image organization policy","A custom IAM role","A firewall rule","A quota on Compute Engine images"],
  answer:[0],
  explanation:"The Trusted Image policy constraint is the org-level control that restricts VM/boot-disk creation to an approved image list, preventing use of arbitrary public images."
},

// ============ CUSTOM: INSTANCE GROUPS (4) ============
{
  id:"c-ig-01", tags:["instance-groups"], type:"single", official:false,
  question:"A managed instance group has a health check attached, and an instance stops responding to it. What is the default on-failure action?",
  options:["Nothing happens automatically","The instance is replaced","The whole MIG is deleted","An email is sent but no action is taken"],
  answer:[1],
  explanation:"By default, a failed health check triggers auto-healing, which replaces the unhealthy instance — this is the entire point of attaching a health check to a MIG."
},
{
  id:"c-ig-02", tags:["instance-groups"], type:"single", official:false,
  question:"You configure a multi-zone MIG with a minimum of 1 and maximum of 3 instances, spanning 3 zones. What is a likely surprise about how many instances actually run?",
  options:[
    "Exactly 1 instance will always run regardless of zone count.",
    "GCP tries to keep at least one instance per zone, so you may end up with more running instances than the stated minimum.",
    "The MIG will refuse to start with fewer than 3 instances.",
    "Multi-zone MIGs ignore the minimum/maximum settings entirely."
  ],
  answer:[1],
  explanation:"Multi-zone MIGs bias toward covering every included zone, which can mean more instances are actually running than the stated minimum implies — a common sizing gotcha."
},
{
  id:"c-ig-03", tags:["instance-groups"], type:"single", official:false,
  question:"What is the key difference between an instance template and a machine image?",
  options:[
    "An instance template is a point-in-time snapshot; a machine image is a reusable launch config.",
    "A machine image is a point-in-time snapshot; an instance template is a reusable launch configuration for future instances.",
    "They are the same thing with different names.",
    "Instance templates can only be used with unmanaged instance groups."
  ],
  answer:[1],
  explanation:"Machine image = snapshot of one existing VM's disks/config at a moment in time. Instance template = a reusable configuration blueprint for creating new instances going forward, not tied to any single existing machine."
},
{
  id:"c-ig-04", tags:["instance-groups"], type:"single", official:false,
  question:"A stateless web-tier MIG needs to add nodes automatically as CPU utilization rises. Which MIG feature handles this?",
  options:["Autoscaling policy","Stateful MIG configuration","Unmanaged instance group","Node affinity labels"],
  answer:[0],
  explanation:"MIG autoscaling policies scale the group up or down based on signals like CPU utilization — exactly the described need. Stateful MIGs are for workloads needing preserved per-instance data, not scaling behavior."
},

// ============ CUSTOM: GKE & KUBERNETES (7) ============
{
  id:"c-gke-01", tags:["gke-kubernetes"], type:"single", official:false,
  question:"A workload's pods are consistently over-provisioned on memory requests, wasting quota, but the number of replicas is correctly sized for traffic. What GKE feature addresses this specifically?",
  options:["Horizontal Pod Autoscaler","Vertical Pod Autoscaler","Cluster Autoscaler","Node Auto Provisioning"],
  answer:[1],
  explanation:"VPA adjusts a pod's CPU/memory requests and limits based on historical usage — the right fix when the actual problem is mis-sized resource requests, not replica count."
},
{
  id:"c-gke-02", tags:["gke-kubernetes"], type:"single", official:false,
  question:"Why is it generally an anti-pattern to run HPA and VPA on the same CPU metric for the same workload simultaneously?",
  options:[
    "GKE blocks this configuration entirely.",
    "VPA changing the CPU request changes the utilization percentage HPA reacts to, so the two can fight each other.",
    "HPA and VPA cannot both be enabled in the same cluster.",
    "It doubles the cost of the cluster."
  ],
  answer:[1],
  explanation:"HPA scales replicas based on CPU utilization percentage, while VPA is busy changing the CPU request that percentage is measured against — running both on the same metric creates a feedback loop. Common safe pattern: VPA on memory, HPA on CPU."
},
{
  id:"c-gke-03", tags:["gke-kubernetes"], type:"single", official:false,
  question:"A company needs GitOps-based multi-cluster configuration management, a managed service mesh, and fleet-based policy enforcement across many GKE clusters. Which GKE offering provides this?",
  options:["GKE Standard","GKE Autopilot","GKE Enterprise","Cluster Autoscaler"],
  answer:[2],
  explanation:"GKE Enterprise is the paid, fleet-oriented tier that adds GitOps config management, managed service mesh, Policy Controller, and multi-cluster ingress on top of the standard per-cluster feature set."
},
{
  id:"c-gke-04", tags:["gke-kubernetes"], type:"single", official:false,
  question:"An application configuration value (not sensitive) needs to be decoupled from the container image so it can change without a rebuild. What Kubernetes object should store it?",
  options:["Secret","ConfigMap","PersistentVolumeClaim","NetworkPolicy"],
  answer:[1],
  explanation:"ConfigMap stores non-confidential key-value configuration separately from the image. Secret is the equivalent object for sensitive data specifically."
},
{
  id:"c-gke-05", tags:["gke-kubernetes"], type:"single", official:false,
  question:"You need exactly one copy of a logging agent pod running on every node in a GKE cluster, including new nodes as they're added. What controller do you use?",
  options:["Deployment","StatefulSet","DaemonSet","Job"],
  answer:[2],
  explanation:"DaemonSet guarantees a pod copy on every (or every matching) node — the standard pattern for node-level agents like log/metric collectors, unlike Deployment which manages an arbitrary replica count unrelated to node count."
},
{
  id:"c-gke-06", tags:["gke-kubernetes"], type:"single", official:false,
  question:"By default, can two pods in different namespaces of the same GKE cluster communicate with each other over the network?",
  options:[
    "No, namespaces are fully isolated networks by default.",
    "Yes, all pods can talk to all other pods by default unless a NetworkPolicy restricts it.",
    "Only if they share the same Service.",
    "Only through an external load balancer."
  ],
  answer:[1],
  explanation:"Kubernetes defaults to allow-all pod-to-pod traffic across the whole cluster; a NetworkPolicy is what you add to actually restrict this at the namespace or pod level."
},
{
  id:"c-gke-07", tags:["gke-kubernetes"], type:"single", official:false,
  question:"Which statement about GKE cluster upgrades and small clusters is accurate?",
  options:[
    "Clusters with fewer than 3 nodes may experience downtime during node upgrades due to lack of spare capacity.",
    "GKE never causes any downtime during upgrades regardless of cluster size.",
    "Only Autopilot clusters are affected by upgrade downtime.",
    "Upgrades always require manually draining every node yourself."
  ],
  answer:[0],
  explanation:"With very few nodes, there's no spare capacity to shift workloads onto while a node upgrades — a real operational risk worth sizing clusters around, especially for Standard mode."
},

// ============ CUSTOM: MANAGED DATABASES (6) ============
{
  id:"c-db-01", tags:["managed-databases"], type:"single", official:false,
  question:"An application needs a globally distributed, strongly consistent relational database that can scale horizontally across regions with minimal operational overhead. Which service fits?",
  options:["Cloud SQL","Cloud Spanner","Bigtable","Firestore"],
  answer:[1],
  explanation:"Spanner is purpose-built to combine strong consistency, relational/SQL access, and horizontal, multi-region scale — the only option here designed for that specific combination."
},
{
  id:"c-db-02", tags:["managed-databases"], type:"single", official:false,
  question:"A read query in Cloud Spanner can tolerate data that is a few seconds stale in exchange for lower latency and reduced load on the write leader. What kind of read should the application request?",
  options:["A strong read","A stale read","A read replica query","A cached read"],
  answer:[1],
  explanation:"Stale reads accept data up to N seconds old and — once staleness tolerance is high enough (roughly 15 seconds) — can typically skip contacting the write leader entirely, improving latency and reducing leader load."
},
{
  id:"c-db-03", tags:["managed-databases"], type:"single", official:false,
  question:"An application team wants to migrate an existing on-premises MySQL database into Cloud SQL with minimal downtime and no manual dump/restore scripting. What should they use?",
  options:["Database Migration Service","Cloud SQL Auth Proxy","Cloud SQL Insights","Storage Transfer Service"],
  answer:[0],
  explanation:"Database Migration Service is the free, serverless, continuous-replication tool purpose-built for exactly this migration path, minimizing downtime during cutover."
},
{
  id:"c-db-04", tags:["managed-databases"], type:"single", official:false,
  question:"A team needs to restore a Firestore database to how it looked yesterday at 3 PM, for auditing purposes, without disturbing the current live database. Which feature fits best?",
  options:["Managed backups (restore to a new database)","Export/import to Cloud Storage","Deleting and recreating the database","Firestore does not support this at all"],
  answer:[0],
  explanation:"Managed backups restore into a brand-new database rather than overwriting the live one, which matches the 'without disturbing the current database' requirement. (Point-in-time recovery is a related but separate opt-in feature for querying a specific timestamp.)"
},
{
  id:"c-db-05", tags:["managed-databases"], type:"single", official:false,
  question:"Which database option requires the most hands-on management from your team, in exchange for being the most cost-effective?",
  options:["Cloud SQL","Cloud Spanner","AlloyDB","Bigtable"],
  answer:[0],
  explanation:"Cloud SQL runs your database engine on a VM you're still responsible for tuning around — the most hands-on of GCP's relational options, but also the cheapest."
},
{
  id:"c-db-06", tags:["managed-databases"], type:"single", official:false,
  question:"A team wants their existing PromQL dashboards and Prometheus alerting rules to keep working after moving GKE workloads to Google Cloud, without operating their own Prometheus servers. What should they use?",
  options:["Cloud Monitoring dashboards only","Managed Service for Prometheus","Cloud Trace","BigQuery ML"],
  answer:[1],
  explanation:"Managed Service for Prometheus stores Prometheus-format metrics inside Cloud Monitoring while staying queryable via standard PromQL and compatible with existing Prometheus-based tooling like Grafana — no self-hosted Prometheus servers required."
},

// ============ CUSTOM: BIGTABLE, ALLOYDB & FILE STORAGE (4) ============
{
  id:"c-bt-01", tags:["bigtable-alloydb-storage"], type:"single", official:false,
  question:"An application needs 99.999% availability from Bigtable. What replication configuration is required?",
  options:["A single cluster in one zone","Multi-cluster routing across 2 clusters","Multi-cluster routing across clusters in 3+ regions","Bigtable cannot reach this SLA"],
  answer:[2],
  explanation:"Bigtable's SLA ladder is: single cluster = 99.9%, 2-cluster multi-cluster routing = 99.99%, clusters spread across 3+ regions = 99.999% — a clean, memorizable, testable number progression."
},
{
  id:"c-bt-02", tags:["bigtable-alloydb-storage"], type:"single", official:false,
  question:"Why doesn't adding more replicated Bigtable clusters increase write throughput, even though it does improve read throughput?",
  options:[
    "Writes are capped by IAM permissions.",
    "Every write must still replicate to every other cluster, so more clusters means more replication overhead, not more capacity.",
    "Bigtable doesn't actually support more than one cluster.",
    "Writes always go to a single global leader regardless of cluster count."
  ],
  answer:[1],
  explanation:"Reads benefit from multi-cluster routing sending requests to the nearest cluster, but every write still has to propagate to all other clusters — so replication overhead grows with cluster count while write capacity does not."
},
{
  id:"c-bt-03", tags:["bigtable-alloydb-storage"], type:"single", official:false,
  question:"A team wants a fully managed, genuinely Postgres-compatible database with significantly higher transaction and analytics performance than stock PostgreSQL. Which service fits?",
  options:["Cloud SQL for PostgreSQL","AlloyDB","Cloud Spanner (PostgreSQL interface)","Bigtable"],
  answer:[1],
  explanation:"AlloyDB is positioned as the enterprise-grade, natively Postgres-compatible option with substantially better transaction/analytics performance than stock Postgres — unlike Spanner's imperfect Postgres interface."
},
{
  id:"c-bt-04", tags:["bigtable-alloydb-storage"], type:"single", official:false,
  question:"A team needs shared file-system semantics (not block storage, not object storage) for an application that expects a traditional mounted file share. What category of service should they look at?",
  options:["Persistent Disk","Managed file storage (e.g. Filestore)","Cloud Storage buckets","Bigtable"],
  answer:[1],
  explanation:"Filestore and similar managed file storage options provide real shared file-system semantics, distinct from block storage (attached to one VM) or object storage (flat namespace, no true directories)."
},

// ============ CUSTOM: BIGQUERY, FIREBASE & PUB/SUB (5) ============
{
  id:"c-bq-01", tags:["bigquery-pubsub"], type:"single", official:false,
  question:"A finance team wants predictable, fixed monthly BigQuery query costs rather than paying per byte scanned, because their query volume is very high and consistent. What should they choose?",
  options:["On-demand pricing","Flat-rate / reserved slot pricing","BI Engine","Storage-only pricing"],
  answer:[1],
  explanation:"Flat-rate (reserved slots) pricing gives predictable, fixed capacity cost, as opposed to on-demand pricing which bills per byte scanned and can vary with query patterns."
},
{
  id:"c-bq-02", tags:["bigquery-pubsub"], type:"single", official:false,
  question:"Which BigQuery capability lets you run analytics queries against data sitting in AWS or Azure without physically moving it into BigQuery first?",
  options:["BigQuery ML","BigQuery Omni","BigQuery BI Engine","BigQuery Data Transfer Service"],
  answer:[1],
  explanation:"BigQuery Omni runs BigQuery analysis directly against data in other clouds, from within the same BigQuery UI/SQL interface, without a separate data-movement step."
},
{
  id:"c-bq-03", tags:["bigquery-pubsub"], type:"single", official:false,
  question:"A publisher service needs to send an event once, and have many independent downstream services react to it without the publisher knowing or caring who they are. What pattern/service fits?",
  options:["Cloud Tasks with a named target","Pub/Sub with multiple subscriptions on one topic","A direct RPC call to each service","Cloud Scheduler"],
  answer:[1],
  explanation:"Pub/Sub is implicit invocation — a publisher just publishes to a topic, and any number of independent subscriptions can be attached for fan-out, with no coupling to specific downstream services."
},
{
  id:"c-bq-04", tags:["bigquery-pubsub"], type:"single", official:false,
  question:"Why is Firebase sometimes flagged as a lock-in risk during architecture reviews?",
  options:[
    "Firebase applications cannot use Google Analytics.",
    "Migrating an application back off Firebase to plain Google Cloud infrastructure is considered difficult.",
    "Firebase only runs in a single region worldwide.",
    "Firebase does not support Cloud Functions."
  ],
  answer:[1],
  explanation:"Firebase is a convenience-first, opinionated bundle (Firestore, Auth, Hosting, Functions, etc.) — great to build in, but unwinding that tight coupling back to raw GCP infrastructure later is a real migration cost worth flagging up front."
},
{
  id:"c-bq-05", tags:["bigquery-pubsub"], type:"single", official:false,
  question:"Which BigQuery ingestion format is explicitly NOT supported for direct load jobs?",
  options:["CSV","Avro","Excel (.xlsx)","Parquet"],
  answer:[2],
  explanation:"Excel is explicitly not a supported BigQuery load format — CSV, JSON, Avro, Parquet, and Google Sheets are, but not native .xlsx files."
},

// ============ CUSTOM: BLOCK STORAGE (3) ============
{
  id:"c-bs-01", tags:["block-storage"], type:"single", official:false,
  question:"A team stops using a Persistent Disk-backed VM but leaves the disk provisioned and detached. What happens to their bill?",
  options:[
    "Nothing is charged while the disk is detached.",
    "They continue to be billed for the provisioned disk regardless of use.",
    "Billing automatically pauses after 30 days of inactivity.",
    "The disk is automatically deleted after a week to save cost."
  ],
  answer:[1],
  explanation:"Block storage disks are billed whether or not they're actively attached/in use — a classic cost-optimization gotcha worth actively cleaning up for."
},
{
  id:"c-bs-02", tags:["block-storage"], type:"single", official:false,
  question:"A workload needs disk storage that survives a full zone outage via synchronous cross-zone replication. What should be provisioned?",
  options:["Zonal Persistent Disk","Regional Persistent Disk","Local SSD","Hyperdisk Throughput"],
  answer:[1],
  explanation:"Regional Persistent Disk synchronously replicates across two zones within a region specifically for multi-zone failover / high availability, backed by a 99.9% SLA — Zonal PD only lives in one zone."
},
{
  id:"c-bs-03", tags:["block-storage"], type:"single", official:false,
  question:"For a machine series that supports it, what is the general guidance on choosing between Hyperdisk and Persistent Disk?",
  options:[
    "Always prefer Persistent Disk for cost reasons.",
    "Prefer Hyperdisk when available — it offers flexible resizing and higher IOPS/throughput ceilings.",
    "They are functionally identical; the choice doesn't matter.",
    "Hyperdisk is only for Windows VMs."
  ],
  answer:[1],
  explanation:"Hyperdisk is the newer generation with flexible resize (not locked to fixed provisioned capacity) and higher performance ceilings — the general guidance is to use it over Persistent Disk whenever your machine series supports it."
},

// ============ CUSTOM: CLOUD STORAGE (5) ============
{
  id:"c-cs-01", tags:["cloud-storage"], type:"single", official:false,
  question:"A compliance team needs long-term regulatory retention data stored at the lowest possible cost, accessed roughly once a year, and is comfortable with no availability SLA. Which storage class fits?",
  options:["Standard","Nearline","Coldline","Archive"],
  answer:[3],
  explanation:"Archive is the lowest-cost class, designed for ~once-a-year access, and explicitly carries no SLA/availability guarantee — the tradeoff for its rock-bottom price."
},
{
  id:"c-cs-01b", tags:["cloud-storage"], type:"single", official:false,
  question:"You want objects to automatically move from Standard to Nearline based on actual access patterns, without writing explicit lifecycle rules yourself. What feature should you enable?",
  options:["Object versioning","Autoclass","Bucket Lock","Signed URLs"],
  answer:[1],
  explanation:"Autoclass automatically transitions objects between storage tiers based on real access activity — a managed alternative to hand-written lifecycle rules, useful when access patterns aren't known in advance."
},
{
  id:"c-cs-02", tags:["cloud-storage"], type:"single", official:false,
  question:"You need to grant a partner temporary, unauthenticated download access to one specific private object for the next 24 hours. What should you generate?",
  options:["A signed URL","An IAM predefined role","A public bucket setting","A VPC Service Controls exception"],
  answer:[0],
  explanation:"Signed URLs grant temporary, time-limited access to a specific object without requiring the requester to authenticate — exactly this scenario."
},
{
  id:"c-cs-03", tags:["cloud-storage"], type:"single", official:false,
  question:"A regulated industry customer needs objects in a bucket to be provably un-deletable and un-modifiable for exactly 7 years, even by administrators, once the policy is locked. What should they configure?",
  options:["Object versioning","Bucket Lock with a locked retention policy","Signed policy documents","Public access prevention"],
  answer:[1],
  explanation:"Bucket Lock's retention policy, once locked, is a one-way door — the retention period can only be increased, never reduced or removed, and objects can't be deleted/overwritten before satisfying it. This is the standard tamper-proof compliance answer."
},
{
  id:"c-cs-04", tags:["cloud-storage"], type:"single", official:false,
  question:"Why can't you use an IAM Condition to restrict public access to only a `public/` prefix within a bucket that has allUsers granted Storage Object Viewer?",
  options:[
    "IAM conditions cannot be applied to the allUsers/allAuthenticatedUsers principals.",
    "Prefixes are not supported in Cloud Storage at all.",
    "You would need to enable Bucket Lock first.",
    "Storage Object Viewer cannot be combined with allUsers."
  ],
  answer:[0],
  explanation:"This is a genuine limitation, not a misconfiguration: IAM conditions cannot scope down the special allUsers/allAuthenticatedUsers principals. If object-level-scoped public access is required, you must fall back to legacy ACLs."
},

// ============ CUSTOM: VPC NETWORKING (5) ============
{
  id:"c-vpc-01", tags:["vpc-networking"], type:"single", official:false,
  question:"A private VM with no external IP needs outbound-only internet access to download OS updates. What should you configure?",
  options:["Cloud NAT","Cloud VPN","VPC Peering","A public IP address"],
  answer:[0],
  explanation:"Cloud NAT provides managed, scalable outbound-only connectivity for resources without public IPs — exactly this pattern, without exposing the VM to inbound internet traffic."
},
{
  id:"c-vpc-02", tags:["vpc-networking"], type:"single", official:false,
  question:"Which VPN option supports IPv6, auto-assigned external IPs, BGP-only dynamic routing, and a higher SLA due to built-in redundancy?",
  options:["Classic VPN","HA VPN","Dedicated Interconnect","Partner Interconnect"],
  answer:[1],
  explanation:"HA VPN is the modern, redundant option with IPv6 support and BGP-only routing; Classic VPN lacks IPv6 support, requires manual external IP assignment, and has a lower SLA."
},
{
  id:"c-vpc-03", tags:["vpc-networking"], type:"single", official:false,
  question:"Two firewall rules exist: one on a folder-level hierarchical firewall policy, one on a specific VPC. Which generally takes precedence in GCP's firewall policy hierarchy?",
  options:[
    "VPC firewall rules always override hierarchical policies.",
    "Rules are evaluated according to the org → folder → VPC hierarchy and explicit priority values, not simply 'most specific wins'.",
    "Only one type of firewall rule can exist per project.",
    "Hierarchical policies are purely advisory and never enforced."
  ],
  answer:[1],
  explanation:"GCP evaluates firewall policy across three levels — organization, folder (hierarchical), and VPC — with explicit rule priorities and defined evaluation order, rather than a blanket 'most specific always wins' rule."
},
{
  id:"c-vpc-04", tags:["vpc-networking"], type:"single", official:false,
  question:"Two VPC networks in different projects need private connectivity without traversing the public internet, while each keeping its own separate administrative boundary. What should you set up?",
  options:["VPC Network Peering","Cloud NAT","A single Shared VPC","Cloud DNS forwarding"],
  answer:[0],
  explanation:"VPC Peering connects two VPCs privately over Google's backbone while each network retains its own separate administrative control — distinct from Shared VPC, which centralizes administration under one host project."
},
{
  id:"c-vpc-05", tags:["vpc-networking"], type:"single", official:false,
  question:"What is the practical difference between a 'public' and 'private' subnet in GCP?",
  options:[
    "There is a dedicated subnet type flag that marks it public or private.",
    "It's purely a matter of whether resources in that subnet are assigned external IP addresses.",
    "Public subnets always live in us-central1.",
    "Private subnets cannot contain any Compute Engine VMs."
  ],
  answer:[1],
  explanation:"There's no hard technical flag distinguishing public vs private subnets in GCP — it comes down entirely to whether you assign external IPs to the resources inside it."
},

// ============ CUSTOM: LOAD BALANCING (4) ============
{
  id:"c-lb-01", tags:["load-balancing"], type:"single", official:false,
  question:"You need a load balancer that serves global HTTP(S) traffic with a single anycast IP and can route based on URL path across backends in multiple regions. What should you deploy?",
  options:["Regional internal TCP/UDP load balancer","Global external Application Load Balancer","Internal Application Load Balancer","Regional external Network Load Balancer"],
  answer:[1],
  explanation:"A global external Application Load Balancer provides a single global anycast IP, Layer 7 URL/path-based routing, and backends across multiple regions — matching every requirement in the scenario."
},
{
  id:"c-lb-02", tags:["load-balancing"], type:"single", official:false,
  question:"An internal microservice needs load balancing purely at the TCP/UDP layer, only reachable from within the same VPC, with no need for HTTP-aware routing. What load balancer type fits?",
  options:["Global external Application Load Balancer","Internal passthrough Network Load Balancer","External Application Load Balancer","Cloud CDN"],
  answer:[1],
  explanation:"An internal passthrough Network Load Balancer operates at Layer 4, stays within the VPC, and doesn't need any Layer 7/HTTP awareness — the right fit for a simple internal TCP/UDP service."
},
{
  id:"c-lb-03", tags:["load-balancing"], type:"single", official:false,
  question:"Which service protects backends behind a Cloud Load Balancer from Layer 7 attacks like SQL injection and cross-site scripting, in addition to basic IP allow/deny rules?",
  options:["Cloud NAT","Cloud Armor","VPC Flow Logs","Cloud Router"],
  answer:[1],
  explanation:"Cloud Armor operates at both Layer 3/4 (IP-based rules, DDoS protection) and Layer 7 (WAF-style rules against SQLi, XSS, etc.) when paired with Cloud Load Balancing."
},
{
  id:"c-lb-04", tags:["load-balancing"], type:"single", official:false,
  question:"A Cloud Run service needs a load balancer in front of it purely for advanced routing features like weighted traffic splitting across regions. Beyond Cloud Run's own revision-based splitting, what's the added-value option?",
  options:["An external Application Load Balancer with serverless NEGs","Cloud NAT","VPC Peering","Persistent Disk"],
  answer:[0],
  explanation:"Serverless Network Endpoint Groups (NEGs) let an external Application Load Balancer front Cloud Run, App Engine, or Cloud Functions, adding cross-region routing and other Layer 7 LB features on top of Cloud Run's own capabilities."
},

// ============ CUSTOM: ADVANCED NETWORKING (4) ============
{
  id:"c-an-01", tags:["advanced-networking"], type:"single", official:false,
  question:"You need to SSH into a Compute Engine VM that intentionally has no external IP address, without opening any inbound internet-facing port. What should you use?",
  options:["IAP TCP forwarding","Cloud NAT","A bastion host with a public IP","Serverless VPC Access connector"],
  answer:[0],
  explanation:"IAP TCP forwarding tunnels SSH/RDP traffic through an identity-aware proxy over an encrypted tunnel, requiring only a firewall rule allowing IAP's specific IP range (35.235.240.0/20) — no external IP or public port needed on the VM itself."
},
{
  id:"c-an-02", tags:["advanced-networking"], type:"single", official:false,
  question:"A Cloud Run service needs outbound access to a Memorystore instance sitting inside a VPC. What is required to make this connection?",
  options:[
    "Nothing — Cloud Run is inside every VPC by default.",
    "Direct VPC egress or a Serverless VPC Access connector.",
    "A Cloud Interconnect circuit.",
    "A Cloud Armor security policy."
  ],
  answer:[1],
  explanation:"Cloud Run isn't attached to any VPC by default — reaching VPC-internal resources like Memorystore requires either Direct VPC egress or a Serverless VPC Access connector."
},
{
  id:"c-an-03", tags:["advanced-networking"], type:"single", official:false,
  question:"Which Network Intelligence Center module would you use to simulate whether a packet from VM A can actually reach VM B across a VPN tunnel, before it becomes a production incident?",
  options:["Firewall Insights","Connectivity Tests","Performance Dashboard","Network Topology"],
  answer:[1],
  explanation:"Connectivity Tests simulate (and can verify) the expected forwarding path between two specific endpoints — exactly the 'why can't A reach B' diagnostic scenario."
},
{
  id:"c-an-04", tags:["advanced-networking"], type:"truefalse", official:false,
  question:"True or False: VPC Flow Logs will still record an egress packet even if a firewall rule denies it, but will NOT record a denied ingress packet.",
  options:["True","False"],
  answer:[0],
  explanation:"True — this asymmetry is a specific, testable fact: denied egress traffic is still sampled/logged, while denied ingress traffic is not sampled at all."
},

// ============ CUSTOM: VM MANAGER & COMPUTE ACCESS (3) ============
{
  id:"c-vm-01", tags:["vm-manager-access"], type:"single", official:false,
  question:"You want SSH access controlled entirely through IAM role assignment, without distributing or managing individual SSH keys per VM. What should you enable?",
  options:["OS Login","Serial console access","A bastion host","Cloud NAT"],
  answer:[0],
  explanation:"OS Login links SSH access directly to Cloud IAM — permissions update dynamically via IAM role assignment (Compute OS Login / Compute OS Admin Login), with no manual SSH key exchange."
},
{
  id:"c-vm-02", tags:["vm-manager-access"], type:"single", official:false,
  question:"You add a new data disk to a running Linux VM and want the mount to persist across reboots without risking the whole VM failing to boot if that disk is ever unavailable. What must you include in /etc/fstab?",
  options:["The `noauto` flag only","The `nofail` mount option","Nothing extra is needed","A hardcoded UUID with no other options"],
  answer:[1],
  explanation:"Without `nofail`, a failure to mount that disk at boot time can prevent the entire VM from booting successfully — a well-known operational trap when adding disks."
},
{
  id:"c-vm-03", tags:["vm-manager-access"], type:"single", official:false,
  question:"You need to keep OS patch levels compliant with policy across a fleet of hundreds of VMs, with visibility into installed software inventory. What should you use?",
  options:["VM Manager (Patch + OS Inventory + OS Policies)","Cloud NAT","Cloud Armor","Cloud Deployment Manager"],
  answer:[0],
  explanation:"VM Manager bundles Patch Management, OS Inventory, and OS Policies specifically for fleet-wide OS compliance and visibility — the purpose-built tool for this need."
},

// ============ CUSTOM: COMPUTE HARDENING & SPECIALIZED INSTANCES (3) ============
{
  id:"c-ch-01", tags:["compute-hardening"], type:"single", official:false,
  question:"A regulated workload needs its data encrypted not just at rest and in transit, but also while actively being processed in memory. What Compute Engine feature provides this?",
  options:["Shielded VM","Confidential VM","Sole-tenant nodes","OS Login"],
  answer:[1],
  explanation:"Confidential VM is the layer specifically for encrypting data in use (in memory, during processing) — a step beyond Shielded VM, which is about verifiable boot integrity, not runtime data encryption."
},
{
  id:"c-ch-02", tags:["compute-hardening"], type:"single", official:false,
  question:"Software licensed per physical CPU core requires dedicated, non-shared hardware for compliance. What Compute Engine feature satisfies this?",
  options:["Sole-tenant nodes","Preemptible VMs","Custom machine types","Managed instance groups"],
  answer:[0],
  explanation:"Sole-tenant nodes dedicate an entire physical server to your project's VMs only — required for per-core/per-socket licensing terms and hardware-isolation compliance requirements."
},
{
  id:"c-ch-03", tags:["compute-hardening"], type:"single", official:false,
  question:"Which Shielded VM component detects, after the fact, whether the most recent boot's measurements differ from an established integrity baseline?",
  options:["Secure Boot","Integrity Monitoring","vTPM key generation","BitLocker"],
  answer:[1],
  explanation:"Integrity Monitoring compares the latest boot's measurements against the baseline and reports pass/fail after the fact; Secure Boot is what actively blocks unsigned components from booting in the first place."
},

// ============ CUSTOM: INFRASTRUCTURE AS CODE (3) ============
{
  id:"c-iac-01", tags:["infrastructure-as-code"], type:"single", official:false,
  question:"A team wants to preview exactly what will change before applying an infrastructure update. Which Terraform workflow step does this?",
  options:["terraform apply","terraform plan","terraform init","terraform destroy"],
  answer:[1],
  explanation:"`terraform plan` previews the changes Terraform would make without applying them — the step you run before `apply` to review the diff."
},
{
  id:"c-iac-02", tags:["infrastructure-as-code"], type:"single", official:false,
  question:"Google's own guidance now points teams away from which native IaC tool, toward Terraform instead?",
  options:["Cloud Deployment Manager","Config Connector","Cloud Foundation Toolkit","Cloud Build"],
  answer:[0],
  explanation:"Cloud Deployment Manager has reached end of support, with Google's guidance pointing toward Infrastructure Manager / Terraform as the practical standard going forward."
},
{
  id:"c-iac-03", tags:["infrastructure-as-code"], type:"single", official:false,
  question:"A Kubernetes-centric team wants to manage GCP resources like Pub/Sub topics and Cloud Storage buckets using the same kubectl-apply workflow and RBAC they already use for workloads. What should they adopt?",
  options:["Config Connector","Cloud Deployment Manager","Cloud Foundation Toolkit","Terraform Cloud"],
  answer:[0],
  explanation:"Config Connector is a Kubernetes add-on that lets you manage GCP resources via Kubernetes-native manifests and RBAC — the fit for an already Kubernetes-centric operational model."
},

// ============ CUSTOM: CLOUD OPERATIONS SUITE (5) ============
{
  id:"c-ops-01", tags:["cloud-operations"], type:"single", official:false,
  question:"Which Cloud Audit Log category must be explicitly enabled because logging every occurrence gets expensive at scale?",
  options:["Admin Activity","Data Access","System Event","Policy Denied"],
  answer:[1],
  explanation:"Data Access logs record reads/writes of actual data and must be explicitly enabled due to volume/cost — Admin Activity, System Event, and Policy Denied are all on by default."
},
{
  id:"c-ops-02", tags:["cloud-operations"], type:"single", official:false,
  question:"An engineer needs read access to Data Access audit logs specifically, in addition to the other audit log types. Which IAM role provides this?",
  options:["Logs Viewer","Private Logs Viewer","Logs Writer","Monitoring Viewer"],
  answer:[1],
  explanation:"Logs Viewer covers Admin Activity, System Event, and Policy Denied logs, but excludes Data Access logs; Private Logs Viewer adds Data Access logs on top."
},
{
  id:"c-ops-03", tags:["cloud-operations"], type:"single", official:false,
  question:"You want to be warned that a disk is likely to hit 80% capacity sometime in the next 24 hours, before it actually happens. Which alerting condition type provides this?",
  options:["Metric threshold","Metric absence","Forecasted metric-value","Log-based condition"],
  answer:[2],
  explanation:"Forecasted metric-value conditions predict a future threshold violation within a 1-hour-to-7-day window — proactive warning rather than reacting only once the threshold is actually crossed."
},
{
  id:"c-ops-04", tags:["cloud-operations"], type:"single", official:false,
  question:"Which Operations Suite tool is best suited for identifying latency bottlenecks across many microservice hops in a single request?",
  options:["Cloud Trace","Cloud Profiler","Error Reporting","Cloud Debugger"],
  answer:[0],
  explanation:"Cloud Trace is specifically for latency/bottleneck analysis across request paths, most valuable for microservices-style workloads with many inter-service calls. Profiler is for CPU/memory usage, not request latency."
},
{
  id:"c-ops-05", tags:["cloud-operations"], type:"single", official:false,
  question:"A recommender flags several Compute Engine VMs with sustained low CPU and network utilization over a 14-day window. Which Google Cloud capability generated this?",
  options:["Active Assist","Cloud Asset Inventory","VPC Flow Logs","Cloud Trace"],
  answer:[0],
  explanation:"This is the Idle VM recommender, part of Google's Active Assist family of ML-driven proactive optimization recommenders."
},

// ============ CUSTOM: CLOUD IDENTITY & IAM OPERATIONS (4) ============
{
  id:"c-ci-01", tags:["cloud-identity-iam-ops"], type:"single", official:false,
  question:"A company wants to give a contractor access to Google Cloud resources only, without provisioning a full Gmail/Docs Workspace seat. What should they use?",
  options:["A full Google Workspace license","Cloud Identity (free or premium)","A shared service account key","A personal Gmail account added to IAM"],
  answer:[1],
  explanation:"Cloud Identity lets you grant Google Cloud access without a full Workspace productivity-suite seat — exactly the described scenario."
},
{
  id:"c-ci-02", tags:["cloud-identity-iam-ops"], type:"single", official:false,
  question:"A company's on-premises Active Directory needs to be treated as the single source of truth for user identity, with changes flowing one-way into Cloud Identity. What service enables this?",
  options:["Google Cloud Directory Sync (GCDS)","External identities via Identity Platform","VPC Service Controls","Access Context Manager"],
  answer:[0],
  explanation:"GCDS is a one-way sync from an authoritative on-prem directory (like AD) into Cloud Identity — changes in Cloud Identity are never pushed back to AD."
},
{
  id:"c-ci-03", tags:["cloud-identity-iam-ops"], type:"single", official:false,
  question:"An application already has its own non-Google user base (email/password, GitHub OAuth, etc.) and wants IAP to authenticate those users instead of requiring Google accounts. What feature enables this?",
  options:["External identities (Identity Platform)","Google Cloud Directory Sync","Two-step verification","Basic IAM roles"],
  answer:[0],
  explanation:"External identities, built on Identity Platform, let IAP authenticate non-Google users via email/password, third-party OAuth, or phone number, issuing a JWT the application inspects for authorization."
},
{
  id:"c-ci-04", tags:["cloud-identity-iam-ops"], type:"single", official:false,
  question:"Which two-step verification method is considered phishing-resistant, unlike SMS or one-time passcodes?",
  options:["SMS codes","One-time passwords (OTP)","FIDO U2F security keys","Backup codes"],
  answer:[2],
  explanation:"FIDO U2F security keys cryptographically bind the authentication to the actual site being accessed, making them phishing-resistant — SMS, OTP, and backup codes are all still phishable."
},

// ============ CUSTOM: DATA ANALYTICS & ETL (5) ============
{
  id:"c-da-01", tags:["data-analytics-etl"], type:"single", official:false,
  question:"A team needs a serverless, autoscaling service that can run the exact same portable pipeline code for both batch and streaming workloads. What should they use?",
  options:["Dataproc","Dataflow","Data Fusion","Cloud Composer"],
  answer:[1],
  explanation:"Dataflow, built on the open-source Apache Beam SDK, runs the same pipeline code for both batch and streaming, fully serverless and autoscaling — Dataproc is managed Hadoop/Spark, a different execution model."
},
{
  id:"c-da-02", tags:["data-analytics-etl"], type:"single", official:false,
  question:"A team already has significant Hadoop/Spark expertise and wants to keep using that ecosystem, but without the multi-hour setup of self-managed clusters. What should they use?",
  options:["Dataflow","Dataproc","Data Fusion","Dataprep"],
  answer:[1],
  explanation:"Dataproc is managed Hadoop/Spark, spinning up a cluster in about 90 seconds — the fit for teams staying on the Hadoop/Spark ecosystem rather than adopting Beam."
},
{
  id:"c-da-03", tags:["data-analytics-etl"], type:"single", official:false,
  question:"A data engineering team wants to author, schedule, and monitor complex Python-defined DAGs with many interdependent tasks, without operating Airflow themselves. What should they use?",
  options:["Cloud Composer","Workflows","Cloud Scheduler","Cloud Tasks"],
  answer:[0],
  explanation:"Cloud Composer is fully managed Apache Airflow, purpose-built for Python-defined DAGs with complex task dependencies — Workflows is a lighter-weight YAML/JSON orchestrator for simpler service-glue scenarios."
},
{
  id:"c-da-04", tags:["data-analytics-etl"], type:"single", official:false,
  question:"Which service performs change data capture (CDC), streaming row-level database changes from an Oracle or MySQL source into BigQuery with low latency?",
  options:["Datastream","BigQuery Data Transfer Service","Storage Transfer Service","Data Catalog"],
  answer:[0],
  explanation:"Datastream is the serverless CDC/replication service for streaming row-level source-database changes into destinations like BigQuery, Cloud SQL, or Cloud Storage."
},
{
  id:"c-da-05", tags:["data-analytics-etl"], type:"single", official:false,
  question:"A dataset contains customer PII that must be discovered, classified, and reversibly tokenized before being used by analysts. Which service and technique fit?",
  options:["Cloud DLP with redaction (irreversible)","Cloud DLP with tokenization (reversible)","Data Catalog with tag templates only","BigQuery encryption at rest only"],
  answer:[1],
  explanation:"Cloud DLP's tokenization method is a reversible cryptographic encoding — appropriate when the data still needs to be reconstituted later, unlike redaction, which destructively removes the value."
},

// ============ CUSTOM: SPECIALIZED PLATFORM SERVICES (4) ============
{
  id:"c-sp-01", tags:["specialized-platform"], type:"single", official:false,
  question:"An organization runs Kubernetes clusters on-premises, in GCP, and in another public cloud, and wants consistent policy enforcement and a single management plane across all of them. What is the core Anthos concept for grouping these clusters?",
  options:["A Fleet","A VPC","A Folder","A Node Pool"],
  answer:[0],
  explanation:"A Fleet is Anthos's logical grouping of Kubernetes clusters regardless of where they run, enabling consistent configuration, policy, and compliance across the group."
},
{
  id:"c-sp-01b", tags:["specialized-platform"], type:"single", official:false,
  question:"A team needs a central orchestrator to sequence calls across Cloud Run, BigQuery, and a third-party HTTP API, with built-in retries and up to a year of wait time for long-running approvals. What should they use?",
  options:["Workflows","Pub/Sub","Cloud Tasks","Eventarc"],
  answer:[0],
  explanation:"Workflows is the serverless orchestration engine for chaining Google Cloud services and external APIs, with durable checkpointing, retry policies, and executions that can wait up to a year — ideal for human-in-the-loop approval steps."
},
{
  id:"c-sp-02", tags:["specialized-platform"], type:"single", official:false,
  question:"A gaming company needs a sub-millisecond-latency, in-memory data store for leaderboards, with high availability via automatic cross-zone failover. What should they choose?",
  options:["Memorystore for Redis, Basic tier","Memorystore for Redis, Standard tier","Bigtable","Firestore"],
  answer:[1],
  explanation:"Standard tier Memorystore for Redis is replicated across two zones with automatic failover, meeting the high-availability requirement — Basic tier is single-instance and doesn't survive a zone failure gracefully."
},
{
  id:"c-sp-03", tags:["specialized-platform"], type:"single", official:false,
  question:"A retailer needs to forecast demand simultaneously across thousands of related SKU/location time series, including many with very little historical data (cold start). What Vertex AI capability is built for this?",
  options:["Vertex Forecast's Global Forecasting Model","BigQuery ML ARIMA+","AutoML Tabular classification","Vertex AI Vision"],
  answer:[0],
  explanation:"Vertex Forecast trains one deep-learning Global Forecasting Model across many related series simultaneously, letting it learn shared patterns — well suited to cold-start/short-history series, unlike classical per-series ARIMA approaches."
},

// ============ EXAMTOPICS: COMMUNITY PRACTICE QUESTIONS (30) ============
{
  id:"et-01", tags:["vm-manager-access"], type:"single", official:false, origin:"ExamTopics",
  question:"An organization gives every employee a Google account. The operations team, which needs only administrative access to a large fleet of Compute Engine servers, must be onboarded with credentials in a way that is operationally efficient, and security needs to be able to trace who accessed any given instance.",
  options:[
    "Generate one shared SSH keypair and put the private key in each team member's hands, with the public key placed in each instance's metadata.",
    "Have each member generate their own keypair and email you the public key, which you push to every instance via a config management tool.",
    "Have each member generate their own keypair and add the public key to their Google account, then grant the compute.osAdminLogin role to the team's Google group.",
    "Generate one shared SSH keypair, distribute the private key, and configure the public key as a project-wide SSH key allowed on every instance."
  ],
  answer:[2],
  explanation:"OS Login ties SSH access to real Google identities, giving centralized audit logs and easy revocation via IAM group membership, unlike manually distributed/rotated SSH keys. (ExamTopics community vote: 95% for this answer, 4% other.)"
},
{
  id:"et-02", tags:["vpc-networking"], type:"single", official:false, origin:"ExamTopics",
  question:"You must create a custom VPC containing a single subnet, and you want that subnet's address range to be as large as it can possibly be.",
  options:["0.0.0.0/0","10.0.0.0/8","172.16.0.0/12","192.168.0.0/16"],
  answer:[1],
  explanation:"/8 is the largest private RFC1918 block among the options offered. (ExamTopics community vote: 95% for this answer, 5% other.)"
},
{
  id:"et-03", tags:["managed-databases"], type:"single", official:false, origin:"ExamTopics",
  question:"You need a cost-effective relational database solution for a small amount of operational data that lives in a single geographic location, and you must be able to restore to any point in time.",
  options:[
    "Cloud SQL (MySQL) with binary logging turned on.",
    "Cloud SQL (MySQL) with failover replicas enabled.",
    "Cloud Spanner set up with 2 nodes.",
    "Cloud Spanner set up as a multi-regional instance."
  ],
  answer:[0],
  explanation:"Point-in-time recovery in Cloud SQL MySQL specifically requires binary logging; Spanner is unnecessary overkill for this small, single-region dataset. (ExamTopics community vote: 100%.)"
},
{
  id:"et-04", tags:["instance-groups"], type:"single", official:false, origin:"ExamTopics",
  question:"You want autohealing configured for a group of Compute Engine instances spread across multiple zones that sit behind network load balancing, using as few steps as possible, so that a VM is recreated once it fails 3 health-check attempts spaced 10 seconds apart.",
  options:[
    "An HTTP load balancer whose backend references the instance group, with the health check set to healthy (HTTP).",
    "An HTTP load balancer with a balancing mode capped at a maximum of 10 RPS.",
    "A managed instance group with the autohealing health check set to healthy (HTTP).",
    "A managed instance group with autoscaling verified to be turned on."
  ],
  answer:[2],
  explanation:"Autohealing is a built-in MIG feature for recreating unhealthy VMs; load-balancer health checks only affect traffic routing, not instance recreation. (ExamTopics community vote: 97% for this answer, 3% other.)"
},
{
  id:"et-05", tags:["gcp-interfaces"], type:"single", official:false, origin:"ExamTopics",
  question:"While working across multiple gcloud configurations, you want to inspect the GKE cluster settings tied to a configuration that is not currently active, using the fewest possible steps.",
  options:[
    "gcloud config configurations describe",
    "gcloud config configurations activate followed by gcloud config list",
    "kubectl config get-contexts",
    "kubectl config use-context followed by kubectl config view"
  ],
  answer:[0],
  explanation:"describe can target a named inactive configuration directly without switching context. (ExamTopics community vote: only 45% chose this answer, 38% picked D instead, 17% other — a genuinely disputed question.)"
},
{
  id:"et-06", tags:["cloud-storage"], type:"single", official:false, origin:"ExamTopics",
  question:"Your company stores its application backup files, used for disaster recovery, in Cloud Storage, and you want to pick the storage class that matches Google's recommended practice.",
  options:["Multi-Regional Storage","Regional Storage","Nearline Storage","Coldline Storage"],
  answer:[3],
  explanation:"DR backups are rarely accessed, matching Coldline's target use case and lowest cost tier for infrequent access; Google recommends Coldline/Archive for such backups. (ExamTopics community vote: 59% for this answer, 35% picked Multi-Regional, 6% other.)"
},
{
  id:"et-07", tags:["apis-quotas-billing"], type:"single", official:false, origin:"ExamTopics",
  question:"Multiple employees have been spinning up GCP projects and paying with personal credit cards that the company later reimburses; the company now wants everything consolidated under one new, official billing account.",
  options:[
    "Email cloud-billing@google.com with your bank account details and request a corporate billing account.",
    "Open a Google Support ticket and share credit card details over the phone when they call.",
    "In the console, go to Resource Manager and move all projects to the root Organization node.",
    "In the console, create a brand-new billing account and configure a payment method."
  ],
  answer:[3],
  explanation:"A real billing account with an actual payment method must exist before projects can be linked to it; simply moving projects to an org node doesn't establish billing. (ExamTopics community vote: 76% for this answer, 24% picked moving to the org node.)"
},
{
  id:"et-08", tags:["vpc-networking"], type:"single", official:false, origin:"ExamTopics",
  question:"An application is hard-coded to look for its licensing server at IP 10.0.3.21. You must deploy that licensing server on Compute Engine without altering the application's configuration, while ensuring it can still reach the server.",
  options:[
    "Reserve 10.0.3.21 as a static internal IP via gcloud and assign it to the licensing server.",
    "Reserve 10.0.3.21 as a static public IP via gcloud and assign it to the licensing server.",
    "Use 10.0.3.21 as a custom ephemeral IP assigned to the licensing server.",
    "Start the server with an automatic ephemeral IP, then later promote it to a static internal IP."
  ],
  answer:[0],
  explanation:"Reserving that exact address as static internal guarantees the app's hardcoded expectation is met; a public IP isn't needed since this is purely an internal lookup. (ExamTopics community vote: 100%.)"
},
{
  id:"et-09", tags:["app-engine"], type:"single", official:false, origin:"ExamTopics",
  question:"You are deploying an application to App Engine and want the instance count to scale in response to request rate, while always keeping at least 3 unoccupied instances on standby.",
  options:[
    "Manual Scaling with 3 instances.",
    "Basic Scaling with min_instances set to 3.",
    "Basic Scaling with max_instances set to 3.",
    "Automatic Scaling with min_idle_instances set to 3."
  ],
  answer:[3],
  explanation:"Automatic Scaling responds to request rate, and min_idle_instances is the specific setting guaranteeing a floor of idle, ready instances at all times. (ExamTopics community vote: 89% for this answer, 11% other.)"
},
{
  id:"et-10", tags:["iam"], type:"single", official:false, origin:"ExamTopics",
  question:"You already have a development project with the right IAM roles configured, and now, using the fewest steps possible, you want a brand-new production project to have those same IAM roles.",
  options:[
    "gcloud iam roles copy, specifying the production project as the destination.",
    "gcloud iam roles copy, specifying your organization as the destination.",
    "In the console, use the 'create role from role' feature.",
    "In the console, use 'create role' and manually select every applicable permission."
  ],
  answer:[0],
  explanation:"This directly copies a custom role definition into another project in a single command, far fewer steps than manually recreating roles. (ExamTopics community vote: 99% for this answer, 1% other.)"
},
{
  id:"et-11", tags:["infrastructure-as-code"], type:"single", official:false, origin:"ExamTopics",
  question:"You need a way to dynamically provision Compute Engine VMs where the exact specifications live in a dedicated configuration file, and you want to stick to Google's recommended approach.",
  options:["Deployment Manager","Cloud Composer","Managed Instance Group","Unmanaged Instance Group"],
  answer:[0],
  explanation:"Deployment Manager is Google's native infrastructure-as-code tool built exactly for declarative, config-file-driven provisioning; Cloud Composer is a workflow orchestrator, not a provisioning tool. (ExamTopics community vote: 93% for this answer, 7% other.)"
},
{
  id:"et-12", tags:["gke-kubernetes"], type:"single", official:false, origin:"ExamTopics",
  question:"You have a Dockerfile that needs to end up running on Kubernetes Engine.",
  options:[
    "Run kubectl app deploy <dockerfilename>.",
    "Run gcloud app deploy <dockerfilename>.",
    "Build a Docker image from the file, push it to Container Registry, write a Deployment YAML pointing to it, and apply it with kubectl.",
    "Build a Docker image from the file, push it to Cloud Storage, write a Deployment YAML pointing to it, and apply it with kubectl."
  ],
  answer:[2],
  explanation:"Kubernetes needs a built image referenced in a manifest; Container Registry is the standard integrated image host, not Cloud Storage. (ExamTopics community vote: 98% for this answer, 2% other.)"
},
{
  id:"et-13", tags:["gcp-interfaces"], type:"single", official:false, origin:"ExamTopics",
  question:"Your development team needs a brand new Jenkins server for their project, and you must get it running using the fewest possible steps.",
  options:[
    "Download and deploy the Jenkins Java WAR file to App Engine Standard.",
    "Spin up a new Compute Engine instance and install Jenkins from the command line.",
    "Create a Kubernetes cluster on Compute Engine and deploy the Jenkins Docker image to it.",
    "Use GCP Marketplace to launch a ready-made Jenkins solution."
  ],
  answer:[3],
  explanation:"Marketplace solutions are pre-packaged, one-click deployments, clearly fewer steps than a manual install or building a Kubernetes deployment from scratch. (ExamTopics community vote: 97% for this answer, 3% other.)"
},
{
  id:"et-14", tags:["infrastructure-as-code"], type:"single", official:false, origin:"ExamTopics",
  question:"You need to update an existing Deployment Manager deployment without causing any downtime to its resources — which command accomplishes this?",
  options:[
    "gcloud deployment-manager deployments create --config <path>",
    "gcloud deployment-manager deployments update --config <path>",
    "gcloud deployment-manager resources create --config <path>",
    "gcloud deployment-manager resources update --config <path>"
  ],
  answer:[1],
  explanation:"\"update\" modifies the existing deployment in place; \"create\" would attempt to provision a new, conflicting one. (ExamTopics community vote: 100%.)"
},
{
  id:"et-15", tags:["bigquery-pubsub"], type:"single", official:false, origin:"ExamTopics",
  question:"Before running an important BigQuery query that you expect will scan a large number of records, you want to find out what it will cost under on-demand pricing.",
  options:[
    "Temporarily switch to flat-rate pricing for the query, then switch back afterward.",
    "Run a dry-run query from the command line to estimate bytes read, then convert that to a dollar figure with the Pricing Calculator.",
    "Run a dry-run query to estimate bytes returned, then convert that to a dollar figure with the Pricing Calculator.",
    "Run a SELECT COUNT(*) to estimate how many rows will be scanned, then convert row count to a dollar figure."
  ],
  answer:[1],
  explanation:"On-demand BigQuery pricing is based on bytes scanned/read (not bytes returned), and a dry run reports exactly that estimate without incurring any actual query cost. (ExamTopics community vote: 100%.)"
},
{
  id:"et-16", tags:["instance-groups"], type:"single", official:false, origin:"ExamTopics",
  question:"You have a single-binary application you want to autoscale based on the underlying infrastructure's CPU usage. Company policy requires you to use virtual machines directly (no containers), and scaling needs to be operationally efficient and set up as quickly as possible.",
  options:[
    "Stand up a GKE cluster and use Horizontal Pod Autoscaling.",
    "Create an instance template and use it in a managed instance group with autoscaling configured.",
    "Create an instance template and use it in a managed instance group that scales on a fixed time-of-day schedule.",
    "Build custom third-party automation around Stackdriver CPU monitoring to scale the app up and down."
  ],
  answer:[1],
  explanation:"Org policy mandates direct VM use, ruling out GKE; MIG autoscaling is GCP's native, built-in mechanism for CPU-based VM autoscaling. (ExamTopics community vote: 100%.)"
},
{
  id:"et-17", tags:["apis-quotas-billing"], type:"single", official:false, origin:"ExamTopics",
  question:"You need to analyze GCP service costs across three separate projects, in order to produce daily and monthly cost estimates by service type for the next six months, using standard SQL query syntax.",
  options:[
    "Export the bill to a Cloud Storage bucket, then import it into Cloud Bigtable for analysis.",
    "Export the bill to a Cloud Storage bucket, then import it into Google Sheets for analysis.",
    "Export transactions to a local file and analyze them with a desktop tool.",
    "Export the bill into a BigQuery dataset and write time-window-based SQL queries against it."
  ],
  answer:[3],
  explanation:"BigQuery billing export is purpose-built for this and natively supports SQL analytics; Sheets and Bigtable aren't designed for this kind of time-windowed SQL analysis. (ExamTopics community vote: 100%.)"
},
{
  id:"et-18", tags:["cloud-storage"], type:"single", official:false, origin:"ExamTopics",
  question:"You need a lifecycle policy so that videos in a specific Regional Cloud Storage bucket move to Coldline storage after 90 days, then get deleted exactly one year after their creation date.",
  options:[
    "Object Lifecycle Management with Age conditions: SetStorageClass at 90 days, Delete at 275 days (365 minus 90).",
    "Object Lifecycle Management with Age conditions: SetStorageClass at 90 days, Delete at 365 days.",
    "gsutil rewrite with the Delete action set to 275 days (365 minus 90).",
    "gsutil rewrite with the Delete action set to 365 days."
  ],
  answer:[1],
  explanation:"Lifecycle Age conditions measure age since object creation, not since the last class transition, so Delete should be set to the full 365 days, not 275. (ExamTopics community vote: 73% for this answer, 26% picked A, 1% other.)"
},
{
  id:"et-19", tags:["service-accounts"], type:"single", official:false, origin:"ExamTopics",
  question:"You have a Linux VM that must connect to Cloud SQL, and you've already created a service account with the right permissions. You want the VM to use that service account instead of the default Compute Engine one.",
  options:[
    "When creating the VM through the web console, specify the service account under 'Identity and API Access'.",
    "Download a JSON private key for the service account and add it to Project Metadata under a key named compute-engine-service-account.",
    "Download a JSON private key and add it to the VM's Custom Metadata under that same key name.",
    "Download a JSON private key, SSH into the VM after creation, and save it under ~/.gcloud/compute-engine-service-account.json."
  ],
  answer:[0],
  explanation:"GCP supports attaching a service account identity directly to a VM at creation time; embedding a JSON key in metadata is a legacy, less secure anti-pattern. (ExamTopics community vote: 62% for this answer, 32% picked C, 5% other.)"
},
{
  id:"et-20", tags:["compute-engine"], type:"single", official:false, origin:"ExamTopics",
  question:"You spun up a SQL Server 2017 instance on Compute Engine to try out new features, and you want to connect to it using the fewest number of steps.",
  options:[
    "Install an RDP client locally and verify a firewall rule exists for port 3389.",
    "Install an RDP client locally, set a Windows username/password in the console, then log in with those credentials.",
    "Set a Windows password in the console, verify a firewall rule for port 22 exists, then click the console's RDP button and supply credentials.",
    "Set a Windows username/password in the console, verify a firewall rule for port 3389 exists, then click the console's RDP button and supply credentials."
  ],
  answer:[3],
  explanation:"Port 3389 is the correct RDP port (not 22), and using the console's built-in RDP button avoids needing a separate third-party client. (ExamTopics community vote: 53% for this answer, 47% picked B — a near-even, disputed question.)"
},
{
  id:"et-21", tags:["gcp-interfaces"], type:"single", official:false, origin:"ExamTopics",
  question:"You have one GCP account operating in its default region/zone and a second account in a non-default region/zone, and you want to start a new Compute Engine instance in each, from the command line.",
  options:[
    "Create two gcloud configurations and use 'configurations activate' to switch between accounts when running the start commands.",
    "Create two gcloud configurations and just run 'gcloud configurations list' to start the instances.",
    "Activate two configurations via 'gcloud configurations activate' and run 'gcloud config list' to start the instances.",
    "Activate two configurations via 'gcloud configurations activate' and run 'gcloud configurations list' to start the instances."
  ],
  answer:[0],
  explanation:"gcloud configurations are exactly designed for managing and switching between multiple account/project contexts via activate. (ExamTopics community vote: 97% for this answer, 3% other.)"
},
{
  id:"et-22", tags:["infrastructure-as-code"], type:"single", official:false, origin:"ExamTopics",
  question:"You significantly modified a complex Deployment Manager template and want to confirm, as fast as possible, that all of its resources' dependencies will be properly satisfied before actually committing it to the project.",
  options:[
    "Add granular logging statements inside a Python-authored template.",
    "Watch the Deployment Manager execution activity on the Stackdriver Logging page.",
    "Run the template against a separate project with an identical configuration and watch for failures.",
    "Run the template with the --preview option in the same project and inspect the state of interdependent resources."
  ],
  answer:[3],
  explanation:"Preview mode evaluates the template and its resource dependencies without actually creating anything, giving fast feedback with no side effects. (ExamTopics community vote: 100%.)"
},
{
  id:"et-23", tags:["data-analytics-etl"], type:"single", official:false, origin:"ExamTopics",
  question:"You're building a pipeline to process time-series data and need to pick which GCP services fill four stages of that pipeline (ingestion, processing, storage, analytics).",
  options:[
    "Cloud Pub/Sub, Cloud Dataflow, Cloud Datastore, BigQuery",
    "Firebase Messages, Cloud Pub/Sub, Cloud Spanner, BigQuery",
    "Cloud Pub/Sub, Cloud Storage, BigQuery, Cloud Bigtable",
    "Cloud Pub/Sub, Cloud Dataflow, Cloud Bigtable, BigQuery"
  ],
  answer:[3],
  explanation:"This is the standard streaming pattern: Pub/Sub for ingestion, Dataflow for processing, Bigtable for high-throughput time-series storage, and BigQuery for analytics. (ExamTopics community vote: 100%.)"
},
{
  id:"et-24", tags:["app-engine"], type:"single", official:false, origin:"ExamTopics",
  question:"Your App Engine project currently serves as your development environment, testing has passed, and now you want a brand-new project to serve as production.",
  options:[
    "Use gcloud to create the new project, then deploy your application into it.",
    "Use gcloud to create the new project and copy the already-deployed application into it.",
    "Write a Deployment Manager config that copies the current App Engine deployment into a new project.",
    "Redeploy using gcloud, passing a new project name as the project parameter to create it on the fly."
  ],
  answer:[0],
  explanation:"Creating a fresh project and deploying directly is the simplest path; there's no built-in mechanism to 'copy' an existing App Engine deployment across projects. (ExamTopics community vote: 83% for this answer, 17% picked C.)"
},
{
  id:"et-25", tags:["cloud-operations"], type:"single", official:false, origin:"ExamTopics",
  question:"You need to configure IAM access-audit logging in BigQuery for a group of external auditors, following Google's recommended practice.",
  options:[
    "Add the auditors' Google group to the predefined 'logging.viewer' and 'bigQuery.dataViewer' roles.",
    "Add the auditors' Google group to two brand-new custom IAM roles.",
    "Add individual auditor user accounts to the predefined 'logging.viewer' and 'bigQuery.dataViewer' roles.",
    "Add individual auditor user accounts to two brand-new custom IAM roles."
  ],
  answer:[0],
  explanation:"Google recommends predefined roles plus group-based assignment over building custom roles or granting access to individual users one by one. (ExamTopics community vote: 78% for this answer, 16% picked custom roles for the group, 6% other.)"
},
{
  id:"et-26", tags:["service-accounts"], type:"single", official:false, origin:"ExamTopics",
  question:"You need to grant a set of Compute Engine instances permission to write data into a specific Cloud Storage bucket, following Google's recommended practice.",
  options:[
    "Create a service account with the access scope 'devstorage.write_only'.",
    "Create a service account with the broad access scope 'cloud-platform'.",
    "Create a service account and grant it the IAM role 'storage.objectCreator' scoped to that bucket.",
    "Create a service account and grant it the IAM role 'storage.objectAdmin' scoped to that bucket."
  ],
  answer:[2],
  explanation:"Fine-grained, bucket-scoped IAM roles are preferred over broad OAuth access scopes, following the principle of least privilege. (ExamTopics community vote: 96% for this answer, 2% other.)"
},
{
  id:"et-27", tags:["cloud-operations"], type:"single", official:false, origin:"ExamTopics",
  question:"Sensitive data sits in three Cloud Storage buckets with data-access logging enabled. Using the fewest possible steps, you need to check a specific user's activity across these buckets — specifically metadata label changes and which files they viewed.",
  options:[
    "In the console, filter the Activity log to find this information.",
    "In the console, filter the Stackdriver log to find this information.",
    "Look at the bucket details in the Storage section of the console.",
    "Create a trace in Stackdriver to find this information."
  ],
  answer:[1],
  explanation:"Data-access audit logs (covering object reads and metadata changes) flow into Stackdriver/Cloud Logging rather than the basic Activity log. (ExamTopics community vote: 54% for this answer, 46% picked the Activity log — a near-even, disputed question.)"
},
{
  id:"et-28", tags:["cloud-storage"], type:"single", official:false, origin:"ExamTopics",
  question:"As the project owner, you want to hand off control of buckets and files in Cloud Storage to some colleagues, following Google's recommended practice for which IAM role to grant.",
  options:["Project Editor","Storage Admin","Storage Object Admin","Storage Object Creator"],
  answer:[1],
  explanation:"Storage Admin grants full control over buckets and objects without granting broader Project Editor rights elsewhere, matching least-privilege for the stated need. (ExamTopics community vote: 100%.)"
},
{
  id:"et-29", tags:["cloud-storage"], type:"single", official:false, origin:"ExamTopics",
  question:"You need to share a sensitive object from a Cloud Storage bucket with an external company that has no Google account, with access to automatically expire after four hours, using the most secure method and fewest steps.",
  options:[
    "Create a signed URL with a four-hour expiration and share that link.",
    "Make the object public and use lifecycle management to remove it after four hours.",
    "Turn the bucket into a static website, share the object's URL, then delete the object after four hours.",
    "Create a separate bucket just for this company, copy the object there, then delete the bucket after four hours."
  ],
  answer:[0],
  explanation:"Signed URLs grant time-limited access without requiring a Google account or making the object public, directly satisfying every stated requirement. (ExamTopics community vote: 100%.)"
},
{
  id:"et-30", tags:["gke-kubernetes"], type:"single", official:false, origin:"ExamTopics",
  question:"You're creating a GKE cluster with the cluster autoscaler feature turned on, and every node — including ones added later by the autoscaler — must run a monitoring pod sending metrics to a third-party tool.",
  options:[
    "Deploy the monitoring pod as a StatefulSet.",
    "Deploy the monitoring pod as a DaemonSet.",
    "Reference the monitoring pod in a Deployment object.",
    "Reference the monitoring pod in a cluster initializer at cluster-creation time."
  ],
  answer:[1],
  explanation:"DaemonSets guarantee exactly one pod copy per node, including any new nodes the autoscaler adds later — Deployments/StatefulSets don't guarantee this per-node placement. (ExamTopics community vote: 100%.)"
},

// ============ CERTIFICATIONEXAMS.PRO: exam9.html PRACTICE QUESTIONS (10) ============
{
  id:"cep9-01", tags:["resource-hierarchy"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You need to fully decommission a Google Cloud project that has sat idle for 30 days, following recommended practice and using the fewest possible steps.",
  options:[
    "Open Billing and simply turn off billing for the project.",
    "With the Project Owner role, shut the project down via IAM & Admin Settings.",
    "Use API & Services to disable every API in the project."
  ],
  answer:[1],
  explanation:"Google's native project-shutdown workflow halts billing, disables services, and schedules deletion with a recovery window in one action; disabling billing or APIs individually leaves resources/artifacts behind."
},
{
  id:"cep9-02", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Norlake Capital, a fintech firm, runs a mission-critical app on VMs in its own colocation facility and wants to lift-and-shift it to Google Cloud with minimal changes, needing automatic scaling that adds instances once average CPU passes 70 percent.",
  options:[
    "A GKE cluster using Horizontal Pod Autoscaler.",
    "A Compute Engine managed instance group autoscaling on average CPU utilization.",
    "A Compute Engine unmanaged instance group autoscaling on CPU.",
    "A Compute Engine managed instance group scaling on a fixed time-of-day schedule."
  ],
  answer:[1],
  explanation:"MIGs support true lift-and-shift (no containerizing needed, unlike GKE) while natively supporting CPU-target autoscaling and health-check-based self-healing; unmanaged groups can't autoscale at all."
},
{
  id:"cep9-03", tags:["cloud-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Riverside Credit Union must store regulatory records that are almost never read but have to be kept for at least 11 years, needing a durable, cost-effective option that can tolerate slower retrieval.",
  options:["Cloud Storage Coldline","Persistent Disk","Cloud Storage Archive","Cloud Storage Standard"],
  answer:[2],
  explanation:"Archive class is built for data that's almost never read, offering the lowest cost for long-term retention while remaining highly durable; retrieval is possible but slower, fitting this case better than Coldline or Standard."
},
{
  id:"cep9-04", tags:["app-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Riverbank Retail runs its production app on App Engine Standard; a serious bug has a ready fix, but the team isn't sure whether it could cause regressions, and they need to validate the fix in production while keeping user risk low.",
  options:[
    "Stand up a second App Engine service and point a subset of client apps at the new endpoint.",
    "Promote the patched version to all traffic, watch logs for 15 minutes, then roll back if needed.",
    "Deploy the new version to the same service and use traffic splitting so only a small slice of requests hit it.",
    "Create an entirely new GCP project for the patched code and migrate users to it in stages."
  ],
  answer:[2],
  explanation:"Traffic splitting exposes real production traffic gradually to the new version while most users stay on the stable one, giving a safe, monitorable canary rollout rather than an all-or-nothing promotion."
},
{
  id:"cep9-05", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Rivertown Analytics runs several offline batch workflows, each of which must run exactly once within every 18-hour window, each with different CPU/memory needs, none needing an immediate response, and the team wants the simplest managed approach with minimal ops.",
  options:[
    "A GKE cluster running Kubernetes CronJob resources.",
    "Dedicated Compute Engine instances per job category, started/stopped via startup scripts.",
    "Cloud Scheduler with Pub/Sub triggering a Cloud Function for each job.",
    "Cloud Composer."
  ],
  answer:[2],
  explanation:"A fully managed, serverless chain: Scheduler handles the timed trigger, Pub/Sub reliably buffers/delivers it, and Cloud Functions runs the job — no clusters or VMs to manage."
},
{
  id:"cep9-06", tags:["app-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"AlpineLedger runs its customer portal on App Engine Standard and wants a new release exposed to just 3 percent of users at first, while keeping the setup operationally simple.",
  options:[
    "Deploy the new version and run gcloud app versions migrate to shift traffic.",
    "Deploy the new version to the existing service and configure traffic splitting at 97%/3%.",
    "Create a new service in the same App Engine app and use URL dispatch rules to send 3% of requests there.",
    "Create a second App Engine application in the same project and use a network load balancer to send 3% of traffic to it."
  ],
  answer:[1],
  explanation:"App Engine's built-in percentage-based traffic splitting directly supports this within a single service, avoiding the extra complexity of new services, dispatch rules, or separate load balancers."
},
{
  id:"cep9-07", tags:["apis-quotas-billing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"The finance lead at Northwind Textiles needs a six-month cost forecast for a planned GCP deployment, and the engineering team has already documented the expected compute, storage, and networking usage.",
  options:[
    "Export Cloud Billing data to BigQuery and project costs based on the last 90 days.",
    "Calculate expected VM-hours and multiply by on-demand VM pricing.",
    "Use the Google Cloud Pricing Calculator, entering the expected usage for each resource family.",
    "Build a custom machine-learning model to predict monthly expenses."
  ],
  answer:[2],
  explanation:"The calculator converts forward-looking, planned usage figures directly into a cost estimate; billing export only reflects historical spend, which doesn't exist yet for a not-yet-deployed workload."
},
{
  id:"cep9-08", tags:["cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"BlueMarble Books runs several Compute Engine VMs for an internal API and wants to be alerted whenever any instance sustains CPU utilization above 85 percent for a full 15 minutes, using Cloud Monitoring.",
  options:[
    "A Cloud Logging alert based on a log filter for CPU utilization, using the metric type compute.googleapis.com/instance/cpu/utilization.",
    "A Cloud Monitoring metric threshold for CPU above 85% for 15 minutes, using the metric type compute.googleapis.com/instance/cpu/usage_time.",
    "A metric-threshold policy that fires when CPU exceeds 85% for 15 minutes, using the metric type compute.googleapis.com/instance/cpu/utilization.",
    "An uptime check with an alerting policy that notifies if the check fails for 15 minutes."
  ],
  answer:[2],
  explanation:"Cloud Monitoring alerting policies with metric thresholds are the purpose-built tool for this; 'utilization' is the correct percentage-based metric type, versus a raw usage_time counter which wouldn't represent a percentage threshold."
},
{
  id:"cep9-09", tags:["app-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"NovaStripe is launching a customer-facing web app on Google Cloud and wants a cost-effective setup that automatically scales with varying traffic, backed by a fully managed database requiring minimal maintenance.",
  options:[
    "Deploy to Cloud Run using BigQuery as the primary data store.",
    "Launch Compute Engine VMs with a fixed instance count, connected to Cloud SQL.",
    "Run the app on App Engine standard environment, backed by Firestore in Datastore mode.",
    "Create a GKE Standard cluster with a manually sized node pool, using Bigtable for the database."
  ],
  answer:[2],
  explanation:"App Engine Standard auto-scales with traffic and needs no server management, and Firestore in Datastore mode is a serverless, fully managed NoSQL database — minimizing ops versus fixed VMs/Cloud SQL or manually-sized GKE/Bigtable."
},
{
  id:"cep9-10", tags:["apis-quotas-billing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You need to know which Google Cloud feature exports per-SKU billing data on roughly a 48-hour cadence and can be queried immediately, without building any ETL pipeline.",
  options:[
    "Cloud Asset Inventory export to BigQuery.",
    "Enable Cloud Billing data export to BigQuery.",
    "Budget notifications sent to Firestore.",
    "A scheduled BigQuery-to-CSV export into Cloud Storage."
  ],
  answer:[1],
  explanation:"This built-in export writes detailed per-SKU cost/usage records directly into BigQuery on a recurring schedule, queryable with standard SQL immediately — unlike Asset Inventory (resource/IAM metadata, not cost data) or manual CSV scheduling."
},

// ============ CERTIFICATIONEXAMS.PRO: exam8.html PRACTICE QUESTIONS (20) ============
{
  id:"cep8-01", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"HarborTrack plans to run a fleet of Compute Engine VMs spread across three zones, with traffic distributed by a regional network load balancer. The lead engineer wants the simplest setup that recreates any VM which stops responding after four failed health checks spaced 15 seconds apart.",
  options:[
    "An external HTTP load balancer whose backend uses a balancing mode capping RPS at 20.",
    "A Cloud Monitoring uptime check with an alerting policy that triggers a Cloud Function to delete and recreate unresponsive VMs.",
    "A regional managed instance group across zones with an autohealing policy using an HTTP health check (4 unhealthy checks, 15-second interval).",
    "A managed instance group with only CPU-based autoscaling at 60 percent enabled."
  ],
  answer:[2],
  explanation:"Regional MIGs natively span multiple zones and pair with built-in autohealing to recreate unresponsive instances per the specified check — no custom monitoring/Cloud Function needed, and the RPS-capping option only shapes traffic rather than recreating instances."
},
{
  id:"cep8-02", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An e-commerce site at example.com runs its frontend and APIs on GKE. Traffic is normally steady but spikes to roughly three times normal for about 25 minutes during flash sales, and the team wants low infrastructure cost while still meeting performance needs during those bursts.",
  options:[
    "A cron-driven script that scales the node pool up before promotions and down afterward.",
    "A fixed-size node pool sized for peak demand, paired with one-year committed-use discounts.",
    "Cluster Autoscaler enabled together with Vertical Pod Autoscaler, so nodes and pod resources adjust automatically.",
    "A node pool of Spot VMs to absorb bursts, accepting the risk of preemption."
  ],
  answer:[2],
  explanation:"Combined node/pod autoscaling reacts elastically to real demand without manual scripts or over-provisioning; a cron script is brittle since sale duration varies, and pre-sizing for peak with committed-use discounts wastes money outside the sale window."
},
{
  id:"cep8-03", tags:["bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"The analytics team at Riverstone Retail aggregates roughly 24 TB of application logs every quarter, and stakeholders run trend analysis at each quarter's end. They need low ongoing storage costs while still being able to run that analysis efficiently whenever requested.",
  options:[
    "Ingest and persist everything in Cloud SQL and run ad hoc SQL scans.",
    "Keep the raw files in Cloud Storage and use BigQuery to query or load them only when analysis is run.",
    "Stand up a long-running Dataproc cluster and store the files in HDFS on the cluster for quarterly Spark jobs.",
    "Store each record as a Firestore document and run quarterly aggregations there."
  ],
  answer:[1],
  explanation:"Cloud Storage is cheap for archiving large log volumes, and BigQuery can query it on demand, paying only for the bytes scanned when needed — a persistent Dataproc/HDFS cluster or a transactional database costs far more for infrequent analytical use."
},
{
  id:"cep8-04", tags:["advanced-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A product team at scrumtuous.com runs several Google-managed services inside one GCP project and must ensure that only a narrowly defined set of those services can exchange data with each other, with everything else in the project — and any external network — unable to reach them.",
  options:["Firewall Rules","VPC Service Controls","Private Service Connect","Shared VPC"],
  answer:[1],
  explanation:"VPC Service Controls lets you define a service perimeter restricting exactly which Google APIs can communicate, denying access from outside the perimeter and from external networks; Firewall Rules/Shared VPC operate at the network/VM level, and Private Service Connect is about private connectivity, not this kind of API-level restriction."
},
{
  id:"cep8-05", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"For a video-sharing feature on mcnz.com, every uploaded clip must automatically be converted into several streaming-friendly renditions and kept in durable storage for playback, using a low-cost approach that needs minimal ops and scales on demand.",
  options:[
    "Persist uploaded videos in Cloud SQL and have a Cloud Function watch for new rows to transcode and store the binaries back in Cloud SQL.",
    "Send Cloud Storage notifications to Pub/Sub to kick off a Dataflow job that encodes the files and saves outputs in BigQuery.",
    "Save uploads in Cloud Storage and trigger a Cloud Function on object-finalize to transcode and write renditions back to Cloud Storage.",
    "Ingest uploads into Firestore documents and use a Firestore trigger to run a Cloud Function that encodes media and stores outputs as Firestore blobs."
  ],
  answer:[2],
  explanation:"This event-driven, serverless pattern starts processing immediately on upload with no servers to manage; Cloud SQL/Firestore are poor fits for large binary media, and routing through Dataflow/BigQuery misapplies analytics tools to a transcoding problem."
},
{
  id:"cep8-06", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Riverbend Credit Union must detect every object creation, update, or deletion in a specific Cloud Storage bucket, with each change triggering an automated compliance check within a few seconds.",
  options:[
    "Set up Cloud Scheduler to run a compliance script every 2 minutes.",
    "Build a Dataflow batch job reading Cloud Storage Pub/Sub notifications every 15 minutes to run the validator.",
    "Deploy a Cloud Function that triggers on Cloud Storage object-change events and calls the compliance checker.",
    "Configure a Cloud Storage lifecycle rule to execute the script directly from the bucket."
  ],
  answer:[2],
  explanation:"Cloud Functions can subscribe directly to storage finalize/delete/metadata-update events, firing within seconds; scheduled polling (every 2 or 15 minutes) introduces delay and can miss rapid sequences, and lifecycle rules can't execute custom validation code at all."
},
{
  id:"cep8-07", tags:["managed-databases"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A fintech startup is moving a new payments analytics service to Google Cloud and must pick a data-storage approach that fits the service's read/write patterns, consistency needs, and query characteristics, while balancing cost and operations — what general principle should guide the choice?",
  options:[
    "Default to Cloud Bigtable because it scales horizontally.",
    "Choose whichever storage service best aligns with the data model and workload characteristics.",
    "Simply select the cheapest product without considering performance or access patterns.",
    "Use Cloud SQL for everything since it offers relational features."
  ],
  answer:[1],
  explanation:"This is the general best-practice principle: matching actual access patterns and consistency requirements to a service's native strengths, rather than defaulting to one product regardless of fit or picking purely on price."
},
{
  id:"cep8-08", tags:["load-balancing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"For a Compute Engine architecture, you're required to achieve a recovery time objective (RTO) under 10 minutes in case of a full regional outage.",
  options:[
    "A single-region managed instance group spread across multiple zones, behind a regional external HTTP load balancer.",
    "Daily exported VM disk snapshots to Cloud Storage.",
    "A regional persistent disk relying on its built-in replication.",
    "Identical managed instance groups running in two separate regions, behind a global HTTP(S) load balancer with health checks for automatic failover."
  ],
  answer:[3],
  explanation:"Only a genuine multi-region compute deployment with global, health-checked load balancing can detect a full regional failure and redirect traffic within minutes; single-region MIGs, snapshots, or a regional persistent disk don't provide standby compute capacity in a second region."
},
{
  id:"cep8-09", tags:["managed-databases"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Riverbank Analytics runs its transactional system on Cloud Spanner and needs a backup/restore plan protecting against accidental deletions and regional outages, retaining scheduled backups for 45 days while keeping recovery time low.",
  options:[
    "Use Cloud Functions with Cloud Scheduler to export Spanner tables to Cloud Storage on a schedule, then reimport during recovery.",
    "Build a Dataflow job to regularly export the database to Avro files in Cloud Storage, importing to restore when needed.",
    "Use Cloud Spanner's own scheduled backups and native restore feature, with 45-day retention.",
    "Use Storage Transfer Service to copy Spanner data into Cloud Storage and recover by copying objects back."
  ],
  answer:[2],
  explanation:"Spanner's built-in backup/restore is purpose-built for exactly this (managed scheduling, retention, and a fast native restore path); DIY export pipelines via Cloud Functions, Dataflow/Avro, or Storage Transfer Service are slower and operationally heavier."
},
{
  id:"cep8-10", tags:["cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A regional travel platform runs nine Cloud SQL for PostgreSQL instances holding sensitive customer data, and you need an automated, efficient way to be notified whenever someone attempts an unapproved DDL (schema-changing) operation.",
  options:[
    "Use Eventarc to capture Cloud SQL schema-change events and invoke a Cloud Function.",
    "Configure Cloud SQL flags to block DDL unless an approved role is present.",
    "Create a logs-based metric in Cloud Logging filtering DDL statements out of Cloud SQL audit logs, then alert via Cloud Monitoring.",
    "Enable Cloud SQL Insights and rely on query analysis to flag schema modifications."
  ],
  answer:[2],
  explanation:"Audit logs capture DDL statements, and a logs-based metric plus a Monitoring alert gives an automated, scalable notification pipeline across all instances; Eventarc doesn't natively expose this granularity, flag-based blocking doesn't notify anyone, and Insights focuses on query performance, not schema-change auditing."
},
{
  id:"cep8-11", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"LumaCart, a retail technology firm, plans to run microservices on GKE in Autopilot mode. The platform team requires that pod IPs stay on internal VPC ranges, that there's no exposure to the public internet, and that fine-grained traffic controls apply between pods.",
  options:[
    "Create an Autopilot cluster with an external HTTP load balancer and enable Network Policy.",
    "Provision the Autopilot cluster in VPC-native mode without enabling Network Policy.",
    "Provision the Autopilot cluster in VPC-native mode and enable Kubernetes Network Policy.",
    "Deploy the workloads to an Autopilot cluster with the default networking settings."
  ],
  answer:[2],
  explanation:"VPC-native mode keeps pod/service IPs internal via alias IPs from VPC secondary ranges (no public exposure), and Network Policy provides the fine-grained pod-to-pod traffic control; without Network Policy enabled there'd be no such restriction, and default settings turn on neither feature."
},
{
  id:"cep8-12", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A logistics startup is migrating a legacy on-prem web app running across eight VMs into Google Cloud. The setup must provide high availability and autoscale on average CPU utilization, while administrators still need direct VM access for troubleshooting — using the fewest steps and simplest ops.",
  options:[
    "App Engine flexible environment with automatic scaling.",
    "Third-party orchestration adding/removing VMs based on Cloud Monitoring metrics.",
    "An instance template used in a managed instance group with CPU-based autoscaling.",
    "Deploy on GKE with Horizontal Pod Autoscaling enabled."
  ],
  answer:[2],
  explanation:"A MIG directly supports this lift-and-shift: CPU-based autoscaling and multi-zone HA are native features, and admins keep direct VM access — unlike App Engine or GKE, which abstract away direct VM access, while third-party orchestration adds needless complexity."
},
{
  id:"cep8-13", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An event ticketing platform runs checkout, refunds, fraud review, and ticket validation as separate containerized services. Traffic spikes unpredictably during the day, and the team needs automatic scaling with very low operational overhead.",
  options:[
    "A managed instance group running each container on Compute Engine VMs.",
    "Deploy the containers to Cloud Run for fully managed automatic scaling.",
    "Run the services on GKE Autopilot.",
    "Launch each container on its own dedicated Compute Engine instance."
  ],
  answer:[1],
  explanation:"Cloud Run is fully managed serverless container hosting that scales each independent microservice automatically per request volume with minimal infrastructure to manage — running containers via MIGs or one VM each requires far more manual scaling logic, and even GKE Autopilot carries more overhead for this simple per-service case."
},
{
  id:"cep8-14", tags:["iam"], type:"single", official:false, origin:"certificationexams.pro",
  question:"At a financial analytics startup, a Compute Engine VM in Project Gamma runs an app under a specific service account that needs read-only access to a Cloud Storage bucket owned by a separate Project Delta, following least privilege.",
  options:[
    "A custom role with all storage permissions, bound at the Project Gamma level.",
    "The Storage Admin role, granted at the organization level.",
    "The Storage Object Viewer role, granted specifically on that one bucket.",
    "The Viewer role, granted on Project Delta as a whole."
  ],
  answer:[2],
  explanation:"This gives exactly the read access needed and nothing more; a project- or org-level grant, or an overly broad custom/Admin role, would violate least privilege by exposing far more data or permissions than required."
},
{
  id:"cep8-15", tags:["block-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A company migrating to Google Cloud needs storage for a Compute Engine VM hosting a transactional database, requiring continuous availability across two zones in one region with built-in replication to survive a zone failure.",
  options:["Filestore","Zonal SSD Persistent Disk","Regional SSD Persistent Disk","Cloud Storage Nearline"],
  answer:[2],
  explanation:"Regional SSD Persistent Disks synchronously replicate data across two zones in the same region, so the disk survives a single zone outage, while still delivering the low-latency, high-IOPS performance a transactional workload needs; zonal disks and Nearline object storage don't offer this cross-zone durability or performance profile."
},
{
  id:"cep8-16", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A platform team running a GKE Standard cluster must ensure worker nodes automatically receive security patches within 45 days and stay on a supported stable Kubernetes minor version, with no manual work required.",
  options:["Turn on Node Auto Repair.","Enable Shielded GKE Nodes.","Enable node pool auto-upgrades.","Specify the newest Kubernetes version when creating the cluster."],
  answer:[2],
  explanation:"Auto-upgrades automatically apply patch and minor version updates to keep nodes current and secure without manual intervention; Node Auto Repair only fixes unhealthy nodes, Shielded Nodes is an unrelated security-hardening feature, and picking the newest version at creation is a one-time action, not ongoing upkeep."
},
{
  id:"cep8-17", tags:["managed-databases"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An order-processing app stores sensitive customer data in Cloud SQL for PostgreSQL, and leadership requires the database to stay writable and available even if one zone in the region becomes unavailable.",
  options:[
    "Create a read replica in another region for disaster recovery.",
    "Turn on High Availability so the instance becomes regional with automatic cross-zone failover.",
    "Configure automated backups and point-in-time recovery with 14-day retention.",
    "Add a read replica in the same region but a different zone."
  ],
  answer:[1],
  explanation:"HA creates a synchronously-replicated standby in a different zone with automatic failover, keeping the instance writable through a zone outage; backups/PITR only help restore after data loss rather than staying live, and read replicas are for read-scaling/DR, not automatic writable failover."
},
{
  id:"cep8-18", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"In GKE, worker nodes need to scale automatically from 4 up to 40 nodes during traffic spikes.",
  options:["HorizontalPodAutoscaler","Autoscale the backing managed instance group directly.","Enable the GKE node pool autoscaler."],
  answer:[2],
  explanation:"The node pool autoscaler is the supported, integrated mechanism for adjusting the actual node count based on pending pod demand; HPA only changes pod replica counts (not node counts), and manually autoscaling the underlying MIG bypasses GKE's own node-management logic."
},
{
  id:"cep8-19", tags:["infrastructure-as-code"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A company rolling out 18 Compute Engine VMs for a new logistics platform wants all required resources declared in a reusable YAML configuration, so deployments stay consistent and repeatable across environments.",
  options:["Managed Instance Group","Cloud Build","Deployment Manager","Unmanaged Instance Group"],
  answer:[2],
  explanation:"Deployment Manager is Google's declarative infrastructure tool, letting you define resources in reusable YAML/templates and deploy the same configuration repeatably; MIGs and unmanaged groups only manage VM fleets, and Cloud Build is a CI/CD build tool rather than an infrastructure-provisioning one."
},
{
  id:"cep8-20", tags:["load-balancing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A new web front end faces unpredictable traffic that can surge up to eight times normal during marketing events, and the team must keep the service responsive, control costs, and maintain high availability across failure domains.",
  options:[
    "App Engine with manual scaling and a fixed number of instances.",
    "A single zonal GKE cluster with Horizontal Pod Autoscaler enabled.",
    "A managed instance group with autoscaling spread across multiple zones, behind a global HTTP(S) load balancer.",
    "One large Compute Engine VM sized to absorb traffic spikes."
  ],
  answer:[2],
  explanation:"This scales elastically with the 8x surges while spreading load across zones for high availability; manual/fixed-instance App Engine and a single oversized VM can't handle sudden spikes cost-effectively, and a single-zone GKE cluster doesn't protect against a zone-level failure."
},

// ============ CERTIFICATIONEXAMS.PRO: exam8.html PRACTICE QUESTIONS (continued, 3 more) ============
{
  id:"cep8-21", tags:["bigquery-pubsub","cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Borealis Retail at mcnz.com is launching a payments service that must ingest purchase events within 2 seconds and sustain about 80,000 messages per minute with at least once delivery. Consumers must scale horizontally independent of producers and the system needs durable buffering during traffic spikes.",
  options:[
    "Write transactions into Bigtable and run batch workers that periodically scan for new records",
    "Publish each transaction to Pub/Sub and process them with autoscaled Cloud Run services as subscribers",
    "Insert incoming transactions into Cloud SQL and have Compute Engine instances poll for unprocessed rows",
    "Enqueue each transaction in Cloud Tasks and target an App Engine service to process requests"
  ],
  answer:[1],
  explanation:"Pub/Sub decouples producers from consumers, buffers durably during spikes, and provides at-least-once delivery at high throughput, while Cloud Run subscribers can scale independently to match load, meeting the 2-second target. Bigtable with periodic batch scans adds latency and has no queue semantics or delivery guarantees. Cloud SQL with polling couples producers/consumers, adds contention, and isn't built as a high-throughput queue. Cloud Tasks with App Engine suits rate-limited, request-driven background work rather than high-throughput event streaming, and lacks pub/sub fan-out semantics."
},
{
  id:"cep8-22", tags:["apis-quotas-billing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Bluemont Retail plans to launch a new analytics platform using BigQuery, Cloud Storage, and Cloud Run. Leadership wants a 90-day cost projection before approving the budget, and the estimate must be produced without deploying any of the workloads.",
  options:[
    "Send your architecture and usage notes to Google Cloud Support and request a monthly cost estimate",
    "Run a limited rollout for 10 days and use Cloud Billing Reports to extrapolate a three month total",
    "Enter your planned services and expected usage into the Google Cloud Pricing Calculator and save the monthly estimate",
    "Read pricing pages for each product and build a Google Sheet that sums the monthly costs by service"
  ],
  answer:[2],
  explanation:"The Pricing Calculator lets you model expected usage of BigQuery, Cloud Storage, and Cloud Run without deploying anything, producing a shareable estimate consistent with Google's own pricing. Support doesn't produce custom architecture cost estimates as a standard service. Running even a short trial deployment contradicts the 'no deployment' requirement and a brief sample can misrepresent steady-state costs. Manually compiling prices from documentation into a spreadsheet is slow and error-prone, and easily misses discounts, free tiers, and nuances like egress pricing."
},
{
  id:"cep8-23", tags:["app-engine","vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Alpine Outfitters is moving three customer-facing web apps to Google App Engine, but leadership insists on keeping the existing database on-premises, reachable via private connectivity, with minimal code changes required to the apps.",
  options:[
    "Configure the apps in App Engine Standard and use Cloud VPN to connect to the on premises database",
    "Configure the apps in App Engine Flexible and rely on Cloud Router to connect to the on premises database",
    "Configure the apps in App Engine Flexible and use Cloud VPN to connect to the on premises database",
    "Migrate the services to Cloud Run and use Cloud VPN to connect to the on premises database"
  ],
  answer:[2],
  explanation:"App Engine Flexible runs inside your VPC, so pairing it with Cloud VPN gives private routing to the on-premises database with little to no code change. App Engine Standard doesn't run inside your VPC by default and can't reach on-prem networks over VPN without a Serverless VPC Access connector, and its runtime constraints can force code changes for long-lived connections. Cloud Router only exchanges routes; it doesn't establish a tunnel, so it still needs a VPN or Interconnect underneath to carry traffic. Cloud Run could also work via a VPC connector plus VPN, but the requirement was specifically to move the apps to App Engine, and Cloud Run's execution model can itself force additional code changes."
},

// ============ CERTIFICATIONEXAMS.PRO: exam4.html PRACTICE QUESTIONS (33) ============
{
  id:"cep4-01", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"mcnz.com runs a stateless web service on Compute Engine in us-east1 and it must keep serving requests if any one zone in the region fails.",
  options:[
    "Build an instance template and manually launch identical VMs in different zones",
    "Place instances in one region behind a global external HTTP load balancer",
    "Create a regional managed instance group that spreads VMs across multiple zones in the region",
    "Run several instances in one zonal managed instance group"
  ],
  answer:[2],
  explanation:"A regional managed instance group spreads identical instances across multiple zones in the region, so the service keeps running if any single zone in us-east1 fails, and it also supports autohealing and autoscaling. Manually launching VMs across zones works initially but isn't self-healing or auto-scaling, so it doesn't reliably maintain capacity after a failure. Putting zonal backends behind a global load balancer doesn't survive a zone failure unless the backends themselves are already spread regionally. A single zonal managed instance group is confined to one zone, so that zone failing takes the whole service down."
},
{
  id:"cep4-02", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You created a custom mode VPC at CoralPeak Studios and plan to add two subnets, one in us-central1 and another in asia-southeast2. The VPC was created without issues but an error appears when creating the second subnet.",
  options:[
    "Shared VPC was not enabled in the host project before attempting to create the subnet",
    "Google Cloud prevents subnets from spanning multiple regions within one VPC",
    "The CIDR range selected for the asia-southeast2 subnet overlaps with the CIDR range already used by the us-central1 subnet",
    "You did not enable IP forwarding on the VPC"
  ],
  answer:[2],
  explanation:"A single VPC can have multiple regional subnets, but their primary and secondary IP ranges must be unique across the whole VPC, so an overlapping CIDR range is the most likely cause of the subnet-creation error. A VPC is global and fully supports subnets in multiple regions, so region-spanning itself isn't blocked. IP forwarding is an instance-level setting for VM traffic forwarding, unrelated to subnet creation. Shared VPC governs cross-project network sharing, not the ability to add a regional subnet within a single project's VPC."
},
{
  id:"cep4-03", tags:["load-balancing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"At mcnz.com you manage a public web service and leadership requires that a complete failure of one region must not take the service offline. Traffic should automatically shift to healthy capacity in another region without manual steps and with only brief interruption.",
  options:[
    "Use a regional external Application Load Balancer in one region and rely on multi zonal redundancy",
    "Configure an external Application Load Balancer with a global frontend and backend services in two regions with health checks for automatic failover",
    "Set up Cloud DNS with two A records and a 30 second TTL to switch traffic between regional IPs during outages",
    "Serve the site from a dual region Cloud Storage bucket behind Cloud CDN"
  ],
  answer:[1],
  explanation:"A global external Application Load Balancer with backends in two regions and health checks automatically detects an unhealthy region and shifts traffic elsewhere with minimal interruption and no manual steps. A regional load balancer with only multi-zonal redundancy still goes fully down if the entire region fails. DNS failover with low TTLs is unreliable because resolvers and clients can cache answers longer than the TTL, and there are no health checks to actively remove a failed endpoint. A dual-region bucket behind Cloud CDN suits static content but doesn't provide compute-based backends or health-check-driven failover for a dynamic service."
},
{
  id:"cep4-04", tags:["data-analytics-etl"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An analytics team at Riverton Media runs nightly Spark jobs on Dataproc where each worker processes a shard taking about 75 minutes. After enabling a policy to scale in idle workers after 10 minutes, total job run time increased. They want to reduce compute costs without lengthening the end-to-end duration.",
  options:[
    "Use Dataproc secondary workers backed by preemptible VMs",
    "Reduce the worker machine type to a smaller vCPU and memory configuration",
    "Increase the Dataproc graceful decommissioning timeout to exceed 75 minutes",
    "Enable Spark dynamic allocation for executors"
  ],
  answer:[2],
  explanation:"Raising the graceful decommissioning timeout above 75 minutes prevents workers from being force-removed mid-task during scale-in, preserving cost savings from autoscaling without extending overall job duration, since the current short drain window is what's killing in-progress tasks. Preemptible secondary workers can still be reclaimed mid-task, risking recomputation and longer runs, and doesn't fix the drain-window issue. Smaller machine types would slow each shard and likely extend the job. Spark dynamic allocation adjusts executor counts within the app but doesn't control cluster scale-in behavior or the decommission drain window."
},
{
  id:"cep4-05", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A regional retail analytics firm runs three core services in its own data center and plans to burst into Google Compute Engine during seasonal peaks. Cloud VMs and on-prem systems must communicate using private RFC1918 addresses rather than public IPs.",
  options:[
    "Migrate all applications entirely to Compute Engine because hybrid networking is unsafe",
    "Use Shared VPC in a new host project to attach on-premises subnets so instances can communicate over private addresses",
    "Create a new VPC in Google Cloud with a distinct RFC1918 range and build Cloud VPN between the data center and the VPC so services can use internal IPs",
    "Provision Cloud Interconnect without changing IP ranges and add Cloud NAT to handle any address overlaps"
  ],
  answer:[2],
  explanation:"A dedicated VPC with a non-overlapping RFC1918 range, connected to the data center via Cloud VPN, gives both sides private internal-IP connectivity, which matches the hybrid-burst requirement. Migrating everything to the cloud eliminates the on-prem side the firm explicitly wants to keep. Shared VPC only shares networks across Google Cloud projects in the same org; it doesn't extend to on-prem networks, so a VPN or dedicated link is still required. Cloud Interconnect with unresolved overlapping IP ranges won't work for private routing, and Cloud NAT only handles outbound internet egress, not address overlap or inbound private connectivity."
},
{
  id:"cep4-06", tags:["compute-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A retail analytics team runs a 12 hour batch job that loads CRM exports into a BigQuery dataset named sales_stage using multiple Compute Engine VMs. The workflow tolerates instances being interrupted and resuming from checkpoints, and they want to cut infrastructure costs without redesigning the system.",
  options:[
    "Use a Managed Instance Group with autoscaling turned on",
    "Buy a one year committed use discount for the vCPUs and memory",
    "Use Compute Engine Spot VMs for the worker instances",
    "Run only on e2-micro instances"
  ],
  answer:[2],
  explanation:"Spot VMs are built for fault-tolerant, interruption-tolerant workloads like this checkpointed batch job, offering deep discounts versus standard instances while leaving the existing architecture unchanged. A one-year committed use discount suits steady, predictable usage, not an interruption-tolerant batch job, and would lock in a long-term commitment unnecessarily. Autoscaling a managed instance group doesn't itself lower per-instance pricing. Shared-core e2-micro instances lack the CPU/memory for this scale of batch processing and would likely miss the 12-hour window, effectively requiring a redesign."
},
{
  id:"cep4-07", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which Google Cloud feature lets you create private DNS names such as api.corp.example that resolve only for internal services within a VPC?",
  options:[
    "Private Service Connect",
    "Cloud DNS private zone for corp.example with A records to internal IPs",
    "Service Directory without DNS integration",
    "Cloud DNS public zone for corp.example"
  ],
  answer:[1],
  explanation:"A Cloud DNS private zone for corp.example, populated with A records pointing to internal IPs, resolves names like api.corp.example only for clients in the VPC networks associated with that zone, without publishing anything to the public internet. Private Service Connect provides private connectivity to services but isn't itself a DNS naming mechanism. Service Directory without DNS integration can register service endpoints but can't answer DNS queries on its own, so it can't provide resolvable private DNS names. A Cloud DNS public zone publishes records to the internet and can't be restricted to internal-only resolution."
},
{
  id:"cep4-08", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"SkyTrail is migrating a container-based web app to GKE. It has a public frontend and a separate backend API that must not be reachable from the public internet, and the workload must run across three zones in one region to tolerate a zone failure.",
  options:[
    "Provision a single zonal GKE cluster and deploy the frontend and backend as separate Deployments and expose the frontend with a Service of type LoadBalancer and expose the backend internally with a Service of type ClusterIP",
    "Create a regional GKE cluster and run both tiers in one Pod and use one Service of type LoadBalancer to expose the Pod",
    "Set up a regional GKE cluster and deploy the frontend and backend as distinct Deployments and publish the frontend with a Service of type LoadBalancer and keep the backend private with a Service of type ClusterIP",
    "Build a regional GKE cluster and configure an HTTP Ingress to route to both the frontend and the backend from a single external IP"
  ],
  answer:[2],
  explanation:"A regional GKE cluster spreads the control plane and nodes across multiple zones in one region, satisfying the zone-failure tolerance requirement, while separate Deployments for each tier allow independent scaling; exposing the frontend via a LoadBalancer Service and the backend via ClusterIP keeps the backend unreachable from the internet. A single zonal cluster can't survive a zone outage. Combining both tiers in one Pod behind one LoadBalancer Service prevents independent scaling and would expose the backend publicly. Routing both services through one Ingress from a single external IP would also expose the backend unless an internal Ingress or extra controls were added, which this option doesn't specify."
},
{
  id:"cep4-09", tags:["bigtable-alloydb-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"mcnz.com is launching a telemetry platform ingesting continuous event data worldwide from connected devices and mobile clients. They need a fully managed database sustaining over 150,000 writes per second while serving recent records with single-digit millisecond latency.",
  options:[
    "Cloud Spanner",
    "Cloud Bigtable",
    "AlloyDB for PostgreSQL",
    "Cloud Firestore in Datastore mode"
  ],
  answer:[1],
  explanation:"Cloud Bigtable is a fully managed, horizontally scalable NoSQL database purpose-built for time-series and telemetry workloads, comfortably sustaining well over 150,000 writes per second with single-digit millisecond latency by adding nodes, and its wide-column design with sorted row keys suits modeling event time and device identifiers. Cloud Spanner offers global scale, strong consistency, and SQL, but its relational write path and indexing make it less suited than a wide-column store for this kind of firehose-style ingestion at the very lowest latency. AlloyDB is optimized for PostgreSQL-compatible OLTP with a single primary for writes, limiting horizontal write scaling versus a distributed NoSQL system. Firestore in Datastore mode is a document database meant for transactional documents and simple queries, not sustained high-velocity telemetry ingestion."
},
{
  id:"cep4-10", tags:["cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which configuration step aligns with recommended Google Cloud governance and security practices across multiple projects?",
  options:[
    "Use one shared project for all teams",
    "Enable and review Cloud Audit Logs across all projects",
    "Grant the Owner role to all engineers"
  ],
  answer:[1],
  explanation:"Enabling and centrally reviewing Cloud Audit Logs across all projects gives consistent visibility into administrative actions and data access, supporting compliance, incident response, and change tracking, and helping detect misconfigurations or suspicious activity org-wide. Using one shared project for all teams reduces isolation, expands the blast radius of mistakes, complicates billing/quotas, and weakens access boundaries — separate projects per team or workload are recommended instead. Granting Owner to all engineers violates least privilege, since Owner is an overly broad primitive role and engineers should only get the specific roles their responsibilities require."
},
{
  id:"cep4-11", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"In a regional managed instance group you must roll out an update gradually while maintaining full serving capacity at all times. Which rolling update configuration should you choose?",
  options:[
    "Create a new regional managed instance group and shift traffic after health checks pass",
    "Enable autoscaling and set the minimum replicas to the current size",
    "Start a rolling update in the Google Cloud console and set Maximum surge to 3 and Maximum unavailable to 0",
    "Start a rolling update with Maximum surge 0 and Maximum unavailable 2"
  ],
  answer:[2],
  explanation:"Setting maxSurge to 3 and maxUnavailable to 0 adds temporary extra instances during the rollout while guaranteeing no existing instance is taken down before its replacement is ready, so full capacity is maintained throughout. Standing up a brand-new instance group and cutting over traffic adds operational overhead and isn't really a 'rolling update' setting. Adjusting autoscaling minimums doesn't control how the update itself proceeds or prevent instances from being pulled during the rollout. maxSurge 0 with maxUnavailable 2 removes instances from service without adding replacement capacity first, directly reducing capacity during the update."
},
{
  id:"cep4-12", tags:["compute-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"At Northwind Outfitters you manage a Compute Engine VM running a critical API and want it to start again automatically if the system crashes or the host reports an error. Which instance setting should you configure?",
  options:[
    "Turn on Deletion protection for the instance",
    "Enable Automatic restart in the availability policy",
    "Set On host maintenance to Terminate VM",
    "Make the VM preemptible by enabling preemptibility"
  ],
  answer:[1],
  explanation:"Automatic restart is the scheduling option that makes Compute Engine bring the VM back up automatically after a crash or host-reported error (non-user-initiated stop), which is exactly what's being asked for. Deletion protection only blocks accidental deletion and has no effect on crash recovery. Setting On host maintenance to Terminate VM changes what happens during planned maintenance (stopping instead of live-migrating) and doesn't provide crash recovery, typically increasing downtime instead. Preemptible (or Spot) VMs can be reclaimed by Google at any time and are not restarted automatically by the platform, making them unsuitable for a critical service."
},
{
  id:"cep4-13", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"In GKE, what is the recommended way for pricing-api to reliably call inventory-api when inventory-api pods are rescheduled or replaced?",
  options:[
    "Run inventory-api as a StatefulSet and connect to pod hostnames",
    "Expose inventory-api with a ClusterIP Service and use its DNS name",
    "Create a NodePort Service and call node IPs and the allocated port",
    "Use a headless Service and connect directly to pod IPs"
  ],
  answer:[1],
  explanation:"A ClusterIP Service provides a stable virtual IP and in-cluster DNS name, and Kubernetes automatically keeps the service's endpoints updated as inventory-api pods are rescheduled, so pricing-api can keep calling the same DNS name and reach healthy pods along with built-in load balancing. Connecting to StatefulSet pod hostnames forces the client to track individual pod identities and bypasses service-level load balancing; StatefulSets are meant for workloads needing stable identity/storage, not general service discovery. A NodePort Service is meant for external access via node IPs, complicating in-cluster calls since node membership changes and not every node runs the pod. A headless Service returns individual pod IPs without a virtual IP, pushing load balancing and IP-churn handling onto the client unnecessarily."
},
{
  id:"cep4-14", tags:["cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Clearbrook Media operates Compute Engine across seven Google Cloud projects and wants a scalable, automated way to find idle or underutilized VM instances and to guide optimization actions across all projects.",
  options:[
    "Export Cloud Billing data and instance metrics to BigQuery and analyze them with Dataflow to produce an underutilization report",
    "Build a Metrics Scope that spans all projects and configure Cloud Monitoring dashboards and alerts to flag low utilization",
    "Turn on VM rightsizing and idle VM recommendations and consume them in the Google Cloud console or through the Recommender API",
    "Manually review instance graphs in the Google Cloud console and stop virtual machines that appear idle"
  ],
  answer:[2],
  explanation:"Google Cloud's built-in Active Assist rightsizing and idle-VM recommendations (accessible via the console or Recommender API) are automated and scalable across projects, directly identifying underutilized VMs and providing prescriptive optimization actions without custom engineering. A custom BigQuery/Dataflow pipeline requires significant build and maintenance effort and just duplicates what Recommender already offers, without prescriptive guidance. A cross-project Metrics Scope with dashboards/alerts centralizes visibility but still requires humans to interpret utilization and decide on rightsizing. Manually reviewing graphs and stopping VMs doesn't scale, isn't automated, and risks inconsistent decisions across projects."
},
{
  id:"cep4-15", tags:["infrastructure-as-code"], type:"single", official:false, origin:"certificationexams.pro",
  question:"The operations team at WillowFin Tech needs to roll out configuration changes to an existing Google Cloud Deployment Manager deployment in production with no service interruption. Which gcloud command applies the updated YAML configuration to the current deployment?",
  options:[
    "gcloud deployment-manager resources describe [resource-name] --deployment [deployment-name]",
    "gcloud deployment-manager deployments update --config [path-to-config]",
    "gcloud deployment-manager deployments update --preview --config [path-to-config]",
    "gcloud deployment-manager deployments create --config [path-to-config]"
  ],
  answer:[1],
  explanation:"The 'deployments update' command applies the new YAML configuration to the existing deployment in place, orchestrating the necessary resource changes without creating a separate deployment. The 'resources describe' command only reads current resource state and makes no changes, so it can't roll out anything. Adding '--preview' generates a preview plan but does not apply it, so a follow-up non-preview update would still be required. The 'deployments create' command provisions a brand-new deployment rather than modifying the existing one, which doesn't meet the requirement to update the current deployment."
},
{
  id:"cep4-16", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Rivertown Media operates a Dataproc cluster in a VPC with a single subnet using 172.16.10.0/24. New Compute Engine VMs need to reach the cluster over internal IPs, but the VPC has no remaining primary addresses, no alias IP ranges available, and no contiguous address space to expand the subnet. The solution should take the fewest steps.",
  options:[
    "Increase the existing subnet to 172.16.10.0/23",
    "Create a separate VPC for the new VMs and enable VPC Network Peering with the Dataproc VPC",
    "Add a new secondary IP range to the subnet and allocate VM addresses from that range",
    "Build a new VPC for the VMs and connect it to the Dataproc VPC with Cloud VPN"
  ],
  answer:[1],
  explanation:"Creating a new VPC for the VMs and peering it with the Dataproc VPC gives private internal-IP connectivity in the fewest steps, without needing contiguous address space or alias ranges in the exhausted subnet. Expanding the existing subnet isn't possible since the scenario states there's no contiguous address space available to grow into. Adding a secondary IP range doesn't help because VM primary IPs must come from the subnet's primary range; secondary ranges are for alias IPs/GKE Pods, not primary address exhaustion. Building a new VPC connected via Cloud VPN would also work, but requires more setup (VPN gateways, routing) than peering, so it doesn't satisfy the 'fewest steps' requirement."
},
{
  id:"cep4-17", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Your team at Meridian Freight runs Compute Engine VMs across two regions hosting four microservices. Every service needs to be reachable by external users via DNS records under example.com, following Google Cloud recommended practices.",
  options:[
    "Use Compute Engine internal DNS to assign names to the VMs and publish those names to users",
    "Set up a public zone in Cloud DNS for example.com and map records to the services' external IPs",
    "Assign an alias IP range to each virtual machine and then expose the internal hostnames for public use",
    "Use Cloud Domains to register example.com and rely on it to resolve the service hostnames on the internet"
  ],
  answer:[1],
  explanation:"A Cloud DNS public zone for example.com makes Google Cloud the authoritative DNS host for the domain and lets you create records pointing to external IPs or (better, for multi-region reliability) to external load balancer frontends, matching recommended practice. Compute Engine's internal DNS only resolves inside the VPC and isn't reachable from the public internet. Alias IP ranges only add extra internal addresses within a subnet; their hostnames aren't publicly routable either. Cloud Domains is just a domain registrar/management service — you still need authoritative DNS hosting such as a Cloud DNS public zone to actually resolve records to your endpoints."
},
{
  id:"cep4-18", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Laminar Labs plans to run a data processing service on a Compute Engine VM that's part of a regional Managed Instance Group. The service must stay available at all times, and compliance requires only one VM instance running in the project at once.",
  options:[
    "Create an unmanaged instance group and start one virtual machine manually",
    "Enable autoscaling and set the minimum number of instances to 0 and set the maximum number of instances to 1",
    "Enable autoscaling and set the minimum number of instances to 1 and set the maximum number of instances to 1",
    "Disable autoscaling and set the target size to 2 instances"
  ],
  answer:[2],
  explanation:"Setting both the autoscaler's minimum and maximum to 1 keeps exactly one VM running at all times while still letting the managed instance group provide autohealing/automatic replacement if that instance fails, satisfying both the always-available and exactly-one-instance requirements. An unmanaged instance group with a manually started VM has no autohealing, so a failure causes downtime, and it isn't even a managed instance group as required. A min of 0 lets the autoscaler scale down to zero during low demand, violating 'available at all times.' A fixed target size of 2 runs two VMs, breaking the one-instance compliance rule."
},
{
  id:"cep4-19", tags:["block-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You run a Compute Engine VM in us-central1-a and want to improve availability by creating an identical VM in us-central1-b using the fewest steps.",
  options:[
    "Regional managed instance group from a template",
    "Live migrate the VM to us-central1-b",
    "Snapshot the boot disk and create a new disk in us-central1-b then launch a VM",
    "Restore the snapshot in the source zone then move the disk to the other zone"
  ],
  answer:[2],
  explanation:"Because persistent disk snapshots are global resources, you can create a new zonal disk directly from the snapshot in us-central1-b and launch a VM from it with matching machine type/metadata, duplicating the original VM in the new zone with minimal steps. Building a managed instance group requires an instance template and is meant for scaling stateless instances, adding unnecessary setup just to clone one VM. Live migration only keeps an instance running during host maintenance within the same zone; it doesn't move or duplicate a VM to a different zone. There's no direct disk 'move' between zones, so restoring in the source zone and then trying to move the disk adds an unnecessary extra step compared to creating the new disk directly in the target zone."
},
{
  id:"cep4-20", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"At mcnz.com your platform team manages two VPC networks in different projects located in us-central1 and europe-west4. These networks need to exchange traffic privately using internal IP addresses so packets stay on the Google backbone and never traverse the public internet.",
  options:[
    "Cloud Interconnect",
    "VPC Network Peering",
    "Cloud DNS",
    "Cloud VPN"
  ],
  answer:[1],
  explanation:"VPC Network Peering connects VPC networks across projects and regions using internal IP addresses, keeping all traffic on Google's private backbone with no gateways or tunnels required, exactly matching the requirement. Cloud Interconnect is built for hybrid connectivity between on-premises networks and Google Cloud, not for directly connecting two VPCs to each other. Cloud DNS only provides name resolution and service discovery; it doesn't move data between networks. Cloud VPN encrypts traffic but sends it over the public internet, which violates the requirement to keep packets off the public internet entirely."
},
{
  id:"cep4-21", tags:["app-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Riverton Labs has an App Engine service running in a development project that has passed integration and regression checks. The team wants to launch it in a separate production project named prod-main-001, and needs the appropriate way to create that project and deploy the app.",
  options:[
    "Create prod-main-001 in the Cloud Console and use Deployment Manager to duplicate the existing App Engine setup into that project",
    "Run gcloud app deploy with the project flag set to prod-main-001 and let the deploy step create the Google Cloud project automatically",
    "Use gcloud to create the project prod-main-001 then deploy the service to that project with gcloud app deploy",
    "Use gcloud to create prod-main-001 then copy the already deployed app from the dev project into the new project using gsutil"
  ],
  answer:[2],
  explanation:"The project must be explicitly created first (with billing enabled), and then the app is deployed to it directly with gcloud app deploy — that's the standard, supported path. Deployment Manager doesn't deploy App Engine service code or clone an existing App Engine app between projects, so it can't do this on its own. gcloud app deploy does not create Google Cloud projects for you; the target project must already exist before deploying. App Engine deployments also aren't 'copied' between projects using gsutil/Cloud Storage tools — the application source must be redeployed to the new project."
},
{
  id:"cep4-22", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"BluePeak Studios needs its client application to reach a license verification service on Compute Engine. The client is already configured to contact the service at internal IP address 10.150.2.33, and that address needs to stay fixed so every existing deployment keeps working without updates.",
  options:[
    "Use Cloud NAT to give the VM a consistent egress address",
    "Reserve a static external IP and configure the instance to use 10.150.2.33 as its external address",
    "Reserve 10.150.2.33 as a static primary internal IP for the Compute Engine instance",
    "Let the VM get an ephemeral internal IP and create a private Cloud DNS record that points a hostname to 10.150.2.33"
  ],
  answer:[2],
  explanation:"Reserving 10.150.2.33 as a static internal IP on the VM's primary interface keeps that address fixed across stops/starts, and even lets you reattach it to a replacement VM later in the same subnet/region, satisfying the requirement that clients keep reaching that exact internal address. Cloud NAT only provides a stable address for outbound internet traffic, not the VM's own internal IP that internal clients use to reach it. 10.150.2.33 is an RFC 1918 private address, so it can't be used as an external/public static IP. Using an ephemeral internal IP with a DNS record wouldn't work anyway since clients are hardwired to the IP itself, not a hostname, and DNS can't route traffic to an IP not actually assigned to the VM. (Similar concept to the earlier 'hardcoded licensing server IP' question — same underlying rule, different scenario.)"
},
{
  id:"cep4-23", tags:["cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"In Logs Explorer, which action shows the exact timestamp when a Google Cloud service account was created?",
  options:[
    "Run the Library query for service account key creation in Logs Explorer",
    "Run gcloud iam service-accounts describe",
    "Query Admin Activity for the Service Account resource in Logs Explorer",
    "Use Cloud Monitoring IAM metrics"
  ],
  answer:[2],
  explanation:"Admin Activity audit logs capture write operations on Google Cloud resources, including service account creation, so filtering Logs Explorer for Admin Activity on the Service Account resource surfaces the create event with its exact, authoritative timestamp. The key-creation library query relates to service account keys, not the account creation event itself, so it wouldn't show account creation time. The gcloud describe command doesn't return an exact creation timestamp for the service account either. Cloud Monitoring IAM metrics are time-series data about activity/performance, not individual audit events with precise timestamps, so they can't pinpoint a creation moment."
},
{
  id:"cep4-24", tags:["apis-quotas-billing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An App Engine Standard application for mcnz.com needs to publish and consume Cloud Pub/Sub messages, authenticating with a dedicated service account, but the Cloud Pub/Sub API is currently disabled in the project. What should be done to ensure the application can successfully use Pub/Sub?",
  options:[
    "Rely on the service account to automatically enable the Cloud Pub/Sub API when the app makes its first call",
    "Use Deployment Manager to roll out the app and expect all referenced services to be enabled automatically",
    "Manually enable the Cloud Pub/Sub API for the project in the API Library in the Google Cloud console",
    "Grant the App Engine default service account the Pub/Sub Admin role and have the application attempt to enable the API on first connection"
  ],
  answer:[2],
  explanation:"APIs must be explicitly turned on at the project level (via the console's API Library or a command like gcloud services enable pubsub.googleapis.com) before any client, including a service account, can successfully call them. Service accounts never auto-enable APIs on first call; a user or automation with Service Usage permissions has to enable it explicitly beforehand. Deployment Manager doesn't automatically enable unrelated APIs referenced by a deployment either. Granting Pub/Sub Admin controls Pub/Sub resource permissions but not the ability to turn the service on — API enablement requires Service Usage permissions, and the API still has to already be enabled before any calls succeed."
},
{
  id:"cep4-25", tags:["iam","compute-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which IAM role allows creating, starting, stopping, and deleting Compute Engine instances without broader network or project level permissions?",
  options:[
    "Editor",
    "Compute Instance Admin v1",
    "Compute Admin",
    "Compute OS Admin Login"
  ],
  answer:[1],
  explanation:"Compute Instance Admin (v1) is a predefined role scoped specifically to VM lifecycle actions (create, start, stop, delete), letting you manage instances without granting broader control over networks, firewalls, or the whole project — a good least-privilege fit. Editor is a broad basic role granting wide write access across many services, far exceeding what's needed just to manage VM instances. Compute Admin grants administrative control over networks, firewalls, disks, and other resources too, which is more access than this scenario requires. Compute OS Admin Login only grants OS-level login access to VMs; it doesn't include permissions to create, start, stop, or delete instances via the Compute Engine API."
},
{
  id:"cep4-26", tags:["advanced-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"NorthRiver Media is launching critical services in Google Cloud and must connect to its on-premises data center with consistently low latency under 5 milliseconds and an aggregate throughput goal close to 80 Gbps.",
  options:[
    "Use Partner Interconnect through a supported service provider",
    "Establish Carrier Peering with Google at a colocation site",
    "Provision Dedicated Interconnect for private high capacity links to your VPC",
    "Configure Cloud VPN with HA VPN tunnels over the public internet"
  ],
  answer:[2],
  explanation:"Dedicated Interconnect gives a direct private physical cross-connect from the data center to Google at high per-link capacity (10 Gbps circuits that can be combined), making the sub-5ms latency and ~80 Gbps throughput targets realistic and predictable. Partner Interconnect routes through a third-party provider's network, which can hit high bandwidth but makes strict sub-5ms latency less predictable due to the extra path — better suited when you can't colocate equipment directly. Carrier Peering connects to Google's public services/APIs, not privately to your VPC, so it can't satisfy the private-connectivity requirement. Cloud VPN with HA VPN tunnels crosses the public internet and is capped well below 80 Gbps in practice, and can't reliably guarantee sub-5ms latency either."
},
{
  id:"cep4-27", tags:["gke-kubernetes"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Stonebrook Apparel is moving all workloads to Google Cloud within 120 days. Operations already uses Jenkins pipelines for configuration changes and plans to run shared internal tooling on a new GKE cluster for consistency with other services, and wants to keep the existing automation working post-migration.",
  options:[
    "Launch the Jenkins solution from Google Cloud Marketplace in the target project",
    "Download the Jenkins installer and deploy it in App Engine Standard",
    "Deploy Jenkins to a Google Kubernetes Engine cluster by applying a Deployment manifest that references the official Jenkins container image",
    "Replace Jenkins with Cloud Build and recreate the pipelines using native build triggers"
  ],
  answer:[2],
  explanation:"Deploying Jenkins onto the GKE cluster via a Deployment (with a persistent volume for the Jenkins home directory and a Service for access) keeps the existing Jenkins pipelines working while aligning with the stated goal of standardizing internal tooling on GKE. Many Cloud Marketplace Jenkins solutions default to deploying on Compute Engine, which would place Jenkins outside the planned GKE cluster, working against the standardization goal. App Engine Standard only supports specific language runtimes and doesn't allow arbitrary installers or long-running daemons, so it can't host Jenkins, which needs persistent storage and full runtime control. Replacing Jenkins with Cloud Build would mean rebuilding all the pipelines from scratch, and Cloud Build isn't a drop-in replacement for Jenkins or its plugin ecosystem."
},
{
  id:"cep4-28", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"AlpineLedger, a fintech startup, operates several Google Cloud projects and wants Compute Engine VMs in different projects to talk to each other using only internal IP addresses, while also giving the network team centralized control of subnets and firewall policy in one place, without using the public internet.",
  options:[
    "Create VPC peering links between the projects to allow private RFC 1918 connectivity",
    "Assign external IP addresses to all VMs and restrict access with firewall rules",
    "Use Shared VPC with a host project and attach the other projects as service projects so VMs communicate only on internal IPs",
    "Set up Cloud VPN tunnels between the projects inside the same region"
  ],
  answer:[2],
  explanation:"Shared VPC lets a host project centrally own the subnets and firewall policy while service projects attach to it, so VMs across all the attached projects communicate over internal IPs from one centrally managed network, satisfying both the internal-only and centralized-control requirements. VPC Peering does give private RFC 1918 connectivity, but each VPC keeps its own separate subnets and firewall rules (no single point of policy control), and peering is non-transitive, adding complexity as more projects join. Assigning external IPs violates the internal-IP-only requirement and would route traffic over the public internet. Cloud VPN tunnels between projects still rely on public IP endpoints and the public internet for transport, and don't centralize subnet/firewall administration either."
},
{
  id:"cep4-29", tags:["load-balancing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"mcnz.com operates a global news portal and wants a single resilient static IP address reachable by users worldwide, with requests served from the closest Google edge location to reduce latency.",
  options:[
    "Create a regional static external IP and place a regional Network Load Balancer in one region",
    "Enable Cloud CDN on a Cloud Storage website and advertise a static IP to users",
    "Reserve a global static external IP and front the service with a Global external HTTP(S) Load Balancer",
    "Configure Cloud DNS with multiple A records that point to VM instance public IPs in different regions"
  ],
  answer:[2],
  explanation:"A global static IP fronted by a Global external HTTP(S) Load Balancer gives one resilient anycast address reachable worldwide, with user requests terminated at the nearest Google edge location, meeting both the single-IP and edge-proximity requirements. A regional static IP with a regional Network Load Balancer is confined to one region, is a pass-through Layer 4 service, and doesn't terminate traffic at the nearest edge. Cloud CDN needs to be enabled on an external HTTP(S) load balancer, not directly on a standalone Cloud Storage website endpoint, and a plain bucket website doesn't offer a reserved static IP to publish. Multiple DNS A records pointing to different regional public IPs gives users several addresses rather than one, and relies on DNS-based distribution without global proxying or edge termination."
},
{
  id:"cep4-30", tags:["iam","bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which IAM configuration allows analysts to run queries in BigQuery while ensuring they cannot access PII stored in Cloud Storage?",
  options:[
    "Grant roles/bigquery.admin to the team",
    "Grant roles/bigquery.dataViewer to an analytics group",
    "Assign roles/viewer at the project level",
    "Grant roles/bigquery.jobUser to the team"
  ],
  answer:[1],
  explanation:"roles/bigquery.dataViewer grants read access to BigQuery datasets/tables for querying, and since BigQuery IAM is separate from Cloud Storage IAM, this role confers no ability to view or download objects in Cloud Storage, keeping PII in buckets inaccessible. roles/bigquery.admin gives full administrative control over BigQuery, far more than analysts need, violating least privilege even though it doesn't itself touch Cloud Storage. The basic roles/viewer role at the project level spans many services and typically includes read access to Cloud Storage objects too, which would expose the PII. roles/bigquery.jobUser only lets users run BigQuery jobs; it doesn't grant read access to datasets/tables and says nothing about Cloud Storage, so alone it wouldn't even let analysts read the data they need."
},
{
  id:"cep4-31", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which Google Cloud service runs containers, automatically scales to zero when idle, handles short traffic spikes, and requires minimal operational effort?",
  options:[
    "Google Kubernetes Engine with Spot VMs",
    "Cloud Batch",
    "Cloud Run",
    "Compute Engine managed instance groups"
  ],
  answer:[2],
  explanation:"Cloud Run is a fully managed, serverless container platform with no clusters or VMs to manage, using request-driven autoscaling that can fan out quickly for bursts and scale all the way back to zero when idle, minimizing both cost and operational effort. GKE with Spot VMs still requires managing clusters, node pools, and upgrades, doesn't scale to zero by default, and Spot VMs can be reclaimed by Google, potentially hurting responsiveness during spikes. Cloud Batch targets batch/HPC-style job scheduling, not request-driven web or API traffic with rapid autoscaling. Compute Engine managed instance groups can autoscale with a load balancer, but require managing VM images, health checks, and capacity policies, aren't serverless, and don't natively scale a container service to zero."
},
{
  id:"cep4-32", tags:["iam","cloud-operations"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You manage the mcnz.com organization in Google Cloud. The compliance logging group must be able to read audit log entries and create log export sinks, and you want to grant only the minimum permissions needed at the organization scope.",
  options:[
    "Assign roles/logging.viewer at the organization level",
    "Assign roles/logging.viewer and roles/logging.logWriter at the organization level",
    "Assign roles/logging.viewer and roles/logging.configWriter at the organization level",
    "Assign roles/logging.admin at the organization level"
  ],
  answer:[2],
  explanation:"Logging Viewer provides read-only access to audit log entries, and pairing it with Logs Configuration Writer adds exactly the ability to create and manage log export sinks, together satisfying both requirements at minimum privilege. Logging Viewer alone lets the group read logs but can't create or manage sinks. Pairing Viewer with Log Writer is wrong because Log Writer only grants the ability to write log entries, not to create or manage sinks, so the sink-creation requirement still isn't met, and it adds unnecessary write capability. Logging Admin would technically work but grants broad administrative control over Logging configuration and data well beyond what's needed, violating least privilege."
},
{
  id:"cep4-33", tags:["app-engine","compute-engine"], type:"single", official:false, origin:"certificationexams.pro",
  question:"HarborWave at example.com is rolling out a stateless HTTP API that can see sudden 25x traffic surges during campaign launches. The platform must scale within seconds as demand changes, and costs need to stay minimal when traffic is idle.",
  options:[
    "App Engine Standard with automatic scaling and built in load balancing",
    "Cloud Run with request based autoscaling for a containerized service",
    "Compute Engine managed instance group with autoscaling behind an HTTP load balancer",
    "A single large Compute Engine VM sized for the highest expected load"
  ],
  answer:[1],
  explanation:"Cloud Run creates and removes instances based on incoming request load with very little operational overhead, letting it react within seconds to a 25x surge while scaling to zero (and its cost) when idle. App Engine Standard's automatic scaling is instance-based and often needs a minimum-instances setting to avoid cold starts, which adds idle cost, and it doesn't offer the same per-request scaling and default scale-to-zero behavior. A Compute Engine managed instance group depends on provisioning VMs, which typically takes minutes, so it can't react within seconds from zero, and keeping at least one warm instance to avoid latency usually adds idle cost. A single large VM sized for peak load means paying for that peak capacity constantly and can't elastically respond to sudden surges at all."
},

// ============ CERTIFICATIONEXAMS.PRO: exam3.html PRACTICE QUESTIONS (10) ============
{
  id:"cep3-01", tags:["apis-quotas-billing","instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"CoralBay Retail operates a regional managed instance group in us-east1 based on an instance template that assigns an external IP to every VM. When the group tries to scale from 8 to 24 instances, creation fails with the API error 'Quota IN_USE_ADDRESSES exceeded.' They want the fastest remediation that keeps the design unchanged and lets the group scale.",
  options:[
    "Move the managed instance group to a different region where the address quota is available",
    "Change the instance template to use ephemeral external IPs instead of static addresses",
    "Request a quota increase for external IP addresses in the affected region for the project",
    "Enable Cloud NAT and update the template to remove external IPs from the VMs"
  ],
  answer:[2],
  explanation:"Requesting a quota increase for external IP addresses in that region is the fastest fix that restores scaling without changing the managed instance group or its template at all; once approved, the group can scale to the desired size with no further modification. Moving to a different region is slower and changes the deployment's footprint, requiring resources to be recreated elsewhere. Switching to ephemeral external IPs doesn't help because ephemeral addresses count toward the same IN_USE_ADDRESSES quota, and it would still require a template update and rolling replacement. Enabling Cloud NAT and removing external IPs changes the design (removing public IPs from each instance) and requires reconfiguration and instance recreation, violating the 'keep the design unchanged' requirement."
},
{
  id:"cep3-02", tags:["iam"], type:"single", official:false, origin:"certificationexams.pro",
  question:"You're configuring access for the on-call operations group at BlueRiver Analytics to manage Compute Engine VMs in a production project. They must be able to start and stop VMs when needed, but must not be able to change VM configurations or gain permissions to any other Google Cloud resources.",
  options:[
    "Assign the roles/compute.instanceAdmin.v1 role to the group",
    "Define a custom IAM role that only includes compute.instances.start and compute.instances.stop and grant it to the group",
    "Assign the roles/editor role to the group",
    "Grant the roles/iam.serviceAccountUser role to the group"
  ],
  answer:[1],
  explanation:"A custom role containing only the start and stop permissions grants exactly what's needed with nothing extra, meeting the strict 'no configuration changes, no other resource access' constraint. roles/compute.instanceAdmin.v1 is too broad, allowing creation, deletion, and modification of instances, metadata, and disks, which the scenario explicitly forbids. roles/editor grants sweeping write access across many services, far beyond the narrow start/stop need. roles/iam.serviceAccountUser doesn't even grant VM start/stop permissions; it instead lets the group act as service accounts, which could unintentionally widen access when combined with other roles."
},
{
  id:"cep3-03", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A subscription video service at example.com is building a payments workflow (authorizations, captures, refunds, daily reconciliation reports) where each capability is an independent Dockerized microservice. Traffic can spike up to 25x during premiere weekends and short promotions, and the platform must scale rapidly with minimal management effort and high availability.",
  options:[
    "Run the containers on a Compute Engine managed instance group with autoscaling enabled",
    "Deploy each microservice as a separate Cloud Run service with automatic scaling",
    "Use Google Kubernetes Engine Autopilot with Horizontal Pod Autoscaler for each microservice",
    "Combine the containers into one image and deploy it on App Engine flexible environment"
  ],
  answer:[1],
  explanation:"Deploying each microservice as its own Cloud Run service scales to zero when idle and scales out rapidly per request during peaks, matches the premiere-weekend/promotion traffic pattern, runs across multiple zones for high availability, and lets each service scale and deploy independently with minimal management. A Compute Engine MIG requires managing instance templates, OS images, and load balancers, with slower scale-out and more operational overhead than a serverless platform. GKE Autopilot with HPA reduces node management but still adds Kubernetes configuration complexity, and pod/cluster scale-up can lag sudden bursts, making it not the minimal-management path. Combining everything into one App Engine flexible image removes each microservice's ability to scale independently, and App Engine flexible has slower instance startup, making it less responsive to bursty traffic."
},
{
  id:"cep3-04", tags:["cloud-operations","bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which export destination supports retaining Cloud Audit Logs for 10 years and performing ad hoc SQL analysis?",
  options:[
    "Cloud Storage",
    "BigQuery",
    "Cloud Spanner",
    "Cloud Bigtable"
  ],
  answer:[1],
  explanation:"BigQuery is a native Cloud Logging export destination where a sink can route audit logs into a dataset, using time-partitioned tables with expiration settings to satisfy a 10-year retention policy while still offering serverless, standard SQL for exploratory analysis of large log volumes. Cloud Storage can archive data cheaply for 10 years but has no built-in SQL engine, requiring external tables or extra pipelines to support ad hoc querying. Cloud Spanner is a transactional relational database and isn't a supported Cloud Logging sink; it's built for OLTP, not large-scale log analytics. Cloud Bigtable is a NoSQL wide-column store, also not a direct Logging sink, and it lacks native SQL querying entirely."
},
{
  id:"cep3-05", tags:["infrastructure-as-code"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A mid-sized media company's platform team must provision and manage distinct Google Cloud projects for development, QA, UAT, and production on a two-week release cadence, requiring fully automated creation and updates with minimal human error and consistent configurations across environments.",
  options:[
    "Use Deployment Manager with separate configurations for each project environment",
    "Configure a Cloud Build pipeline that runs gcloud scripts when a new environment is requested",
    "Implement Terraform with reusable modules for project and resource provisioning and use environment specific variable files",
    "Use Config Connector with GitOps and manage resources as Kubernetes manifests synchronized from Git"
  ],
  answer:[2],
  explanation:"Terraform with reusable modules and per-environment variable files gives idempotent, declarative plans/applies that integrate cleanly with CI to support a two-week cadence of fully automated, consistent environment creation and updates. Deployment Manager is in maintenance mode with a smaller ecosystem and fewer modern features, making it a weaker long-term choice for a growing multi-environment platform. A Cloud Build pipeline running imperative gcloud scripts is harder to keep idempotent and consistent, and is more prone to configuration drift than a declarative IaC tool. Config Connector with GitOps works well for managing Kubernetes-style resources, but project creation and org-level resources are more complex under this model, adding operational overhead versus a straightforward IaC-based provisioning workflow."
},
{
  id:"cep3-06", tags:["bigtable-alloydb-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"BlueMart uses Cloud Bigtable to store point-of-sale telemetry, and over the past 90 days has seen higher read latency clustering around certain contiguous row key ranges during busy shopping times. They want to pinpoint exactly where the hotspots occur and make informed changes to reduce them.",
  options:[
    "Create an additional column family to partition the table for faster lookups",
    "Add more nodes to the Bigtable cluster to scale read capacity",
    "Use Bigtable Key Visualizer to find hotspot row ranges and adjust the key design and access pattern",
    "Analyze request latency in Cloud Trace to pinpoint slow service calls"
  ],
  answer:[2],
  explanation:"Key Visualizer provides an interactive heatmap of metrics across contiguous row key ranges over time, directly showing exactly where read latency spikes during busy periods so the row key design and access pattern can be adjusted to fix it. Adding a column family doesn't partition data across nodes — Bigtable distributes by row key range, and column families mainly control storage layout and garbage collection, not load distribution. Adding more nodes doesn't help because a hotspot concentrates load on a small number of tablets that stay bottlenecked regardless of overall cluster size; the row key distribution itself needs to change. Cloud Trace shows application-level latency and RPC paths but has no visibility into contiguous hot row ranges causing storage-level hotspots inside Bigtable."
},
{
  id:"cep3-07", tags:["managed-databases"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which Google Cloud database offers global strong consistency with distributed transactions across regions and can horizontally scale to about 2 million writes and 5 million reads per minute?",
  options:[
    "Cloud Bigtable",
    "Cloud Spanner",
    "AlloyDB"
  ],
  answer:[1],
  explanation:"Cloud Spanner provides global strong consistency with ACID distributed transactions across regions via synchronous replication and the TrueTime API, and scales horizontally to sustain millions of writes and reads per minute while preserving consistency and availability across multi-region configurations. Cloud Bigtable is a NoSQL wide-column store without multi-row or cross-table ACID transactions, and its multi-cluster replication favors eventual consistency for remote replicas rather than global strong consistency. AlloyDB is a PostgreSQL-compatible service that is primarily regional, with high availability within a region and optional cross-region read replicas, but it doesn't provide globally distributed transactions with strong cross-region consistency."
},
{
  id:"cep3-08", tags:["bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which fully managed Google Cloud service should be used to ingest approximately ten million events per hour and deliver them to multiple subscribers with low latency?",
  options:[
    "Cloud Dataflow",
    "Cloud Pub/Sub",
    "Pub/Sub Lite"
  ],
  answer:[1],
  explanation:"Cloud Pub/Sub is a fully managed, global messaging service built to ingest high volumes of events and fan them out to many independent subscribers with low latency, supporting multiple subscriptions per topic and both push and pull delivery — a direct match for distributing about ten million events per hour. Cloud Dataflow is a managed stream/batch processing engine, not a low-latency fan-out message broker; it's meant to transform or enrich data rather than serve as the primary ingestion/distribution layer. Pub/Sub Lite is not fully managed — you must provision and manage zones yourself, and its zonal topics carry different availability/management trade-offs, so despite handling high throughput it doesn't meet the 'fully managed' requirement."
},
{
  id:"cep3-09", tags:["vpc-networking"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A team needs to bring up four Compute Engine VMs in a staging project. The instances must accept inbound TCP connections on port 8080 and allow administrators to connect via RDP, following Google-recommended VPC firewall rule practices.",
  options:[
    "Create an ingress firewall rule that permits TCP traffic on ports 8080 and 3389 and leave the target as all instances in the network",
    "Add a shared network tag to the VMs and create an ingress firewall rule that allows UDP on port 8080 and TCP on port 636 using that tag as the target",
    "Assign a common network tag to the four VMs and create a single ingress firewall rule that allows TCP ports 8080 and 3389 with that tag set as the target",
    "Use gcloud to create an egress firewall rule that references the instances network tag and opens ports 8080 and 3389"
  ],
  answer:[2],
  explanation:"An ingress rule allowing TCP on ports 8080 and 3389 (RDP's actual port/protocol), scoped to a shared network tag on just those four VMs, satisfies both connectivity needs while following Google's recommendation to scope firewall rules to specific targets (tags or service accounts) rather than the whole network, reducing blast radius. Targeting 'all instances in the network' instead of a tag applies the rule far more broadly than recommended. The UDP-8080/TCP-636 option is wrong on protocol (8080 is conventionally TCP, not UDP) and port (636 is LDAP over SSL, not RDP). An egress rule is the wrong direction entirely — the requirement is inbound access, which must be implemented with an ingress rule."
},
{
  id:"cep3-10", tags:["cloud-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"In Cloud Storage with object versioning enabled, which lifecycle configuration transitions only noncurrent object versions to a storage class suited for monthly access and edits after 30 days?",
  options:[
    "Enable Autoclass on the bucket",
    "Lifecycle rule to move noncurrent versions to Coldline after 30 days",
    "Lifecycle rule to move noncurrent versions to Nearline after 30 days",
    "Lifecycle rule to move all objects to Nearline after 30 days"
  ],
  answer:[2],
  explanation:"A lifecycle rule targeting only noncurrent versions and moving them to Nearline after 30 days leaves the current live object untouched, and Nearline is designed for data accessed roughly monthly while still supporting occasional reads/writes at reasonable cost — a direct match. Autoclass automatically adjusts storage classes for all objects based on observed access patterns, but it doesn't specifically target only noncurrent versions after a fixed number of days. Coldline is optimized for access less than once per quarter and has higher retrieval costs, making it a mismatch for monthly edits. Moving 'all objects' to Nearline would also move the current live object, which the requirement explicitly excludes."
},

// ============ CERTIFICATIONEXAMS.PRO: exam2.html PRACTICE QUESTIONS (10) ============
{
  id:"cep2-01", tags:["iam","bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A streaming media startup has moved its reporting workloads to BigQuery. The data insights team runs queries against BigQuery datasets to refine ad spend for customer growth, and contractors rotate on and off the team roughly every 90 days. They need to follow Google-recommended IAM practices while keeping administration simple and permissions minimal.",
  options:[
    "Create a Cloud Identity account for each analyst and grant BigQuery Data Viewer to each account",
    "Create a Google Group for the analysts and grant BigQuery Data Owner to that group",
    "Place the analysts in a Google Group and grant BigQuery Job User at the project level",
    "Place the analysts in a Google Group and grant BigQuery Data Viewer on the required datasets"
  ],
  answer:[3],
  explanation:"Placing rotating analysts in a Google Group and granting BigQuery Data Viewer scoped to just the needed datasets follows least privilege and keeps administration simple, since adding/removing contractors is just a group membership change. Granting roles to individual Cloud Identity accounts increases administrative overhead and doesn't scale well as contractors rotate; Google recommends managing access via groups instead. Data Owner on a group is excessive since it allows modifying/deleting data, violating least privilege for a read-only reporting use case. BigQuery Job User only allows running jobs, not reading datasets, and it's scoped at the broader project level rather than the narrower dataset level needed here."
},
{
  id:"cep2-02", tags:["data-analytics-etl","bigquery-pubsub"], type:"single", official:false, origin:"certificationexams.pro",
  question:"scrumtuous.com is building a new analytics platform that must process about 3 million clickstream events per hour, ingest nightly partner files of roughly 200 GB, store data durably, and support large-scale SQL analytics with minimal operations overhead.",
  options:[
    "Configure Cloud SQL as the central warehouse for analytics and ingestion workloads",
    "Use BigQuery as the analytical store and build Dataflow pipelines for both streaming ingestion and batch loads",
    "Deploy Dataproc with Spark and use Cloud Storage for data at rest and Spark Structured Streaming for event ingestion",
    "Make Cloud Storage the processing layer and connect Pub/Sub for ingesting data"
  ],
  answer:[1],
  explanation:"BigQuery as the serverless analytical warehouse paired with Dataflow (which unifies streaming and batch processing) matches both ingestion patterns: a streaming pipeline can read clickstream events from Pub/Sub and write to BigQuery via the Storage Write API, while a batch pipeline loads the nightly 200GB files from Cloud Storage — both autoscale and are fully managed, keeping ops overhead low. Cloud SQL is built for transactional workloads, not large-scale analytics, and has storage/concurrency limits that would create unnecessary constraints here. Dataproc with Spark requires managing clusters and doesn't provide a serverless analytical warehouse on its own, needing extra components to match BigQuery's ease and performance. Cloud Storage is just durable object storage, not a processing engine or SQL warehouse, so pairing it with Pub/Sub for ingestion still leaves no processing/analytics layer."
},
{
  id:"cep2-03", tags:["cloud-run-functions"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which Google Cloud service provides a fully managed cron scheduler to run jobs every 45 minutes and at 01:00 UTC each day?",
  options:[
    "Cloud Tasks",
    "Cloud Scheduler",
    "Workflows",
    "Cloud Functions"
  ],
  answer:[1],
  explanation:"Cloud Scheduler is the fully managed cron service where you define standard cron schedules that reliably trigger HTTP endpoints or publish to Pub/Sub, letting you set one job every 45 minutes and another daily at 01:00 UTC, with time zone selection and retry configuration. Cloud Tasks is a managed queue for delivering asynchronous tasks to workers; it doesn't provide cron-style scheduling to kick off runs at fixed times. Workflows orchestrates steps across services and APIs but has no built-in scheduler and typically relies on an external trigger. Cloud Functions provides event-driven compute to run code; it's not a scheduling service and is commonly triggered by a scheduler rather than acting as one."
},
{
  id:"cep2-04", tags:["instance-groups"], type:"single", official:false, origin:"certificationexams.pro",
  question:"A team at Orchard Analytics wants to run a web tier on Compute Engine that grows and shrinks automatically based on load, relying on an instance template. In what order should they perform the tasks to build an autoscaled managed instance group using that template?",
  options:[
    "Create an instance template and enable autoscaling on the template, then create a managed instance group from that template",
    "First create an instance template, then create a managed instance group from it, and finally configure autoscaling on the group",
    "Create the managed instance group first, then build an instance template and attach it to the existing group and turn on autoscaling",
    "Use an unmanaged instance group created with Deployment Manager and attach an autoscaler to control scaling"
  ],
  answer:[1],
  explanation:"The correct order is template first (defining VM settings), then a managed instance group built from that template, and finally autoscaling configured on the group itself, since the autoscaler adjusts group size rather than modifying the template. Autoscaling can't be configured directly on an instance template — the autoscaler always attaches to a managed instance group, not a template. A managed instance group requires a template to be created in the first place, so you can't create the group before the template exists (though the template can be updated later). Unmanaged instance groups don't support autoscaling at all; the autoscaler only works with managed instance groups."
},
{
  id:"cep2-05", tags:["cloud-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An insurance startup needs to store sensitive claim PDFs in Google Cloud with strong security while keeping them readily accessible. Files are read often during the first 45 days after upload and rarely afterward, but when older files are requested the team expects low latency access.",
  options:[
    "Enable Autoclass on a dual-region Cloud Storage bucket so objects move between Standard, Nearline and colder tiers automatically",
    "Keep objects in a Regional storage bucket and have an administrator change them to Nearline after 45 days",
    "Store files in the Standard storage class and set an Object Lifecycle Management rule to transition them to Nearline after 45 days",
    "Use Multi-Region storage for new files and automatically transition them to Archive after 45 days"
  ],
  answer:[2],
  explanation:"Starting in Standard (optimized for the frequent first-45-day reads) and using a lifecycle rule to auto-transition to Nearline afterward lowers storage cost while keeping millisecond-latency access for the rare later requests, and Cloud Storage IAM plus CMEK can secure data across all classes. Autoclass is less appropriate here because the access pattern is already known and predictable (a clean 45-day cutoff), whereas Autoclass may shift objects to colder classes with less predictable retrieval costs, and a dual-region location adds unneeded cost. Manual administrator changes after 45 days are error-prone and don't scale as well as automated lifecycle rules. Transitioning straight to Archive after 45 days would make the still-occasional later reads unnecessarily expensive, since Archive carries higher retrieval costs and a long minimum storage duration."
},
{
  id:"cep2-06", tags:["managed-databases"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Which native Google Cloud feature can automatically scale Cloud Spanner capacity based on CPU utilization?",
  options:[
    "Cloud Scheduler script to set Spanner capacity on a fixed schedule",
    "Cloud Monitoring alert with Cloud Run webhook to adjust Spanner processing units",
    "Enable Compute Engine autoscaler on the Spanner instance"
  ],
  answer:[1],
  explanation:"A Cloud Monitoring alert that watches Spanner CPU utilization and fires a webhook to a Cloud Run service, which then calls the Spanner Admin API to update processing units, creates a native, metrics-driven feedback loop that reacts to actual load. A Cloud Scheduler-driven fixed schedule can't respond to sudden spikes or dips in CPU load, so it isn't true utilization-based autoscaling. The Compute Engine autoscaler only works with managed instance groups and VM instances; Cloud Spanner is a fully managed service scaled through its own Admin API, not the Compute Engine autoscaler."
},
{
  id:"cep2-07", tags:["cloud-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Aurora Booksellers stores application artifacts in Cloud Storage, uploaded once and processed later. Objects are read frequently for the first 45 days, then only rarely for the rest of the first year, and compliance requires retaining them for three years. They want Object Lifecycle Management configured to minimize storage cost while meeting these access and retention needs.",
  options:[
    "Create lifecycle rules to keep objects in Nearline for 45 days and then transition them to Archive for three years",
    "Create lifecycle rules to keep objects in Standard for 45 days then move them to Archive for three years",
    "Create lifecycle rules to keep objects in Standard for 45 days then transition to Coldline until the object age reaches one year and finally move them to Archive for the next two years",
    "Create lifecycle rules to keep objects in Nearline for 45 days then transition to Coldline until one year from creation and finally move them to Archive for two additional years"
  ],
  answer:[2],
  explanation:"Standard for the first 45 days avoids retrieval fees during frequent reads, Coldline fits the 'occasional access' period through month twelve at low storage cost with practical retrieval, and Archive for the final two years offers the lowest storage price once access is nearly nonexistent — this progression matches the described access pattern precisely (paired with a bucket retention policy to enforce the 3-year retention). Starting in Nearline during the frequent first-45-days would add retrieval costs, since Nearline targets sub-monthly access, not daily reads. Going straight from Standard to Archive skips the Coldline stage suited to months 2-12 of occasional access, making those reads needlessly expensive in Archive. Starting in Nearline (instead of Standard) for the first 45 days again adds retrieval charges during a period of genuinely frequent access."
},
{
  id:"cep2-08", tags:["service-accounts","cloud-storage"], type:"single", official:false, origin:"certificationexams.pro",
  question:"Compute Engine VMs must upload logs to the foo-logs-archive bucket with permission only to create objects. Which IAM configuration provides the least privilege?",
  options:[
    "Use the default Compute Engine service account with the full storage access scope on the VMs",
    "Create a dedicated service account for the instance group and grant it Storage Object Creator on the foo-logs-archive bucket then attach that service account to the VMs",
    "Grant the instance service account the Storage Admin role on the project",
    "Grant the instance service account the Storage Object Admin role on the foo-logs-archive bucket"
  ],
  answer:[1],
  explanation:"A dedicated service account granted only Storage Object Creator on the specific bucket allows writing new objects but not reading, listing, overwriting, or deleting — exactly matching the 'create objects only' requirement at the narrowest scope. The default service account with full storage access scope is too coarse; scopes don't restrict specific actions like deletion or listing, and the default account can carry broader permissions than needed. Storage Admin at the project level grants full administrative control over all Cloud Storage resources in the project, far beyond creating objects in one bucket. Storage Object Admin on the bucket still includes read, overwrite, and delete permissions, violating the 'only create' requirement."
},
{
  id:"cep2-09", tags:["apis-quotas-billing"], type:"single", official:false, origin:"certificationexams.pro",
  question:"An organization needs an automated cost summary that runs every 10 days, groups costs by project, and produces a report that can be shared.",
  options:[
    "Cloud Monitoring dashboards",
    "Cloud Billing budget with Pub/Sub and Cloud Functions to BigQuery",
    "Export Cloud Billing to BigQuery then schedule aggregations and use Looker Studio auto refresh",
    "Cloud Billing reports in the console"
  ],
  answer:[2],
  explanation:"Exporting Cloud Billing data to BigQuery gives detailed, project-tagged cost records that a scheduled query can aggregate every 10 days into a reporting table, which a Looker Studio report (with auto-refresh) can then present and share — directly matching the periodic, shareable, project-grouped requirement. Cloud Monitoring dashboards focus on infrastructure/application metrics and logs, not detailed billing line items, and can't run scheduled SQL aggregations. A Billing budget with Pub/Sub and Cloud Functions is designed for threshold-based alerts, not scheduled time-based summaries, adding complexity without delivering reliable 10-day project aggregation. Billing reports in the console are ad hoc visualizations meant for in-console viewing, not automated delivery on a fixed cadence or sharing outside the console."
},
{
  id:"cep2-10", tags:["vm-manager-access"], type:"multi", official:false, origin:"certificationexams.pro",
  question:"Your team at mcnz.com needs to reach a Compute Engine VM running Ubuntu 22.04 LTS, and no one has any preexisting SSH keys on the instance. Which methods allow you to connect to this VM?",
  options:[
    "Use Cloud Load Balancing",
    "Open an SSH session from the Cloud Console",
    "Connect with RDP",
    "Run gcloud compute ssh to connect"
  ],
  answer:[1,3],
  explanation:"Both the Cloud Console's browser-based SSH and the gcloud compute ssh CLI command automatically generate a temporary SSH key pair and add the public key to instance or project metadata (or use OS Login if enabled), so no preexisting keys are required for either method — both work out of the box for this Ubuntu VM. Cloud Load Balancing isn't a remote access method at all; it only distributes client traffic to backends and doesn't provide interactive shell access or inject SSH keys. RDP is the Windows remote desktop protocol and isn't the standard or supported login method for a Linux (Ubuntu) VM by default."
},

// ============ GITHUB PRACTICE QUESTIONS (first 60 of source set) ============
{
  id:"gh-01", tags:["instance-groups","load-balancing"], type:"single", official:false, origin:"GitHub",
  question:"Your company needs to deploy a web application that can automatically scale based on traffic. The application consists of a frontend and backend. Which Google Cloud service combination would be most appropriate?",
  options:["App Engine Standard Environment for both frontend and backend","Compute Engine with managed instance groups and Cloud Load Balancing","Cloud Run for frontend and Cloud Functions for backend","Google Kubernetes Engine with Horizontal Pod Autoscaler"],
  answer:[1],
  explanation:"Compute Engine with managed instance groups provides auto-scaling capabilities, and Cloud Load Balancing distributes traffic effectively. This is a classic scalable architecture pattern."
},
{
  id:"gh-02", tags:["cloud-storage"], type:"single", official:false, origin:"GitHub",
  question:"You need to store application logs that will be accessed frequently for the first 30 days, then rarely accessed for up to 1 year. What Cloud Storage class configuration should you use?",
  options:["Standard for all data","Nearline for all data","Standard with lifecycle policy to move to Nearline after 30 days","Regional with lifecycle policy to move to Coldline after 30 days"],
  answer:[2],
  explanation:"Standard storage for frequent access (first 30 days), then lifecycle policy automatically moves data to Nearline for infrequent access, optimizing costs."
},
{
  id:"gh-03", tags:["cloud-run-functions"], type:"single", official:false, origin:"GitHub",
  question:"Your team needs to deploy a containerized application that requires exactly 2 vCPUs and 4GB RAM. The application must run 24/7 with minimal management overhead. Which service should you choose?",
  options:["Cloud Functions","App Engine Flexible Environment","Cloud Run","Compute Engine"],
  answer:[2],
  explanation:"Cloud Run is ideal for containerized applications with specific resource requirements and provides serverless scaling with minimal management."
},
{
  id:"gh-04", tags:["managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"You are migrating a MySQL database to Google Cloud. The database is currently 500GB and requires high availability with automatic failover. Which option should you choose?",
  options:["Cloud SQL for MySQL with High Availability configuration","Cloud Spanner","Firestore in Datastore mode","MySQL on Compute Engine with manual replication"],
  answer:[0],
  explanation:"Cloud SQL for MySQL with HA configuration provides automatic failover, managed backups, and is perfect for traditional MySQL workloads."
},
{
  id:"gh-05", tags:["gke-kubernetes","iam"], type:"single", official:false, origin:"GitHub",
  question:"Your application running on GKE needs to access Cloud Storage buckets. What is the most secure way to provide these permissions?",
  options:["Create a service account key and store it in a Kubernetes Secret","Use Workload Identity to bind Kubernetes Service Account to Google Service Account","Grant permissions directly to the GKE node service account","Use Application Default Credentials with gcloud auth"],
  answer:[1],
  explanation:"Workload Identity is the recommended secure method to access Google Cloud services from GKE without storing service account keys."
},
{
  id:"gh-06", tags:["infrastructure-as-code"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement a CI/CD pipeline that automatically builds and deploys code when changes are pushed to a Git repository. Which Google Cloud service should you use?",
  options:["Cloud Scheduler","Cloud Build","Cloud Composer","Cloud Dataflow"],
  answer:[1],
  explanation:"Cloud Build is Google Cloud's CI/CD service that can automatically trigger builds from Git repositories and deploy applications."
},
{
  id:"gh-07", tags:["vpc-networking"], type:"single", official:false, origin:"GitHub",
  question:"Your company needs to ensure that all VM instances in a specific subnet cannot access the internet directly but can still receive updates from Google's update servers. How should you configure this?",
  options:["Create a firewall rule blocking all outbound traffic","Use Private Google Access and remove external IP addresses from VMs","Configure Cloud NAT for outbound internet access","Use VPC peering to route traffic through another network"],
  answer:[1],
  explanation:"Private Google Access allows VMs without external IPs to reach Google services and receive updates while preventing direct internet access."
},
{
  id:"gh-08", tags:["data-analytics-etl","compute-engine"], type:"single", official:false, origin:"GitHub",
  question:"You need to run a big data processing job that processes 10TB of data once per week. The job takes about 2 hours to complete. Which service is most cost-effective?",
  options:["Compute Engine with persistent instances","Dataflow with batch processing","Dataproc with preemptible instances","BigQuery for data processing"],
  answer:[2],
  explanation:"Dataproc with preemptible instances is cost-effective for batch jobs that can tolerate interruptions, perfect for weekly processing jobs."
},
{
  id:"gh-09", tags:["specialized-platform"], type:"single", official:false, origin:"GitHub",
  question:"Your web application needs to store user session data that expires after 1 hour. The data needs to be accessed with very low latency. Which storage option should you use?",
  options:["Cloud SQL","Firestore","Memorystore for Redis","Cloud Storage"],
  answer:[2],
  explanation:"Memorystore for Redis provides in-memory caching with TTL support, perfect for session data with expiration requirements."
},
{
  id:"gh-10", tags:["cloud-operations"], type:"single", official:false, origin:"GitHub",
  question:"You need to set up monitoring alerts when CPU utilization of your Compute Engine instances exceeds 80% for more than 5 minutes. Which service should you use?",
  options:["Cloud Logging","Cloud Monitoring (formerly Stackdriver)","Cloud Trace","Cloud Debugger"],
  answer:[1],
  explanation:"Cloud Monitoring provides alerting capabilities based on metrics like CPU utilization with configurable thresholds and time windows."
},
{
  id:"gh-11", tags:["bigquery-pubsub"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to process messages asynchronously with guaranteed delivery and the ability to replay messages. Which service should you use?",
  options:["Cloud Tasks","Cloud Pub/Sub","Cloud Scheduler","Cloud Functions"],
  answer:[1],
  explanation:"Cloud Pub/Sub provides guaranteed message delivery, message retention for replay, and supports asynchronous processing patterns."
},
{
  id:"gh-12", tags:["gke-kubernetes"], type:"single", official:false, origin:"GitHub",
  question:"You need to provide secure access to a private GKE cluster for your development team. What is the recommended approach?",
  options:["Enable public endpoint and use firewall rules","Use authorized networks to limit access by IP","Set up a bastion host in the same VPC","Use Identity-Aware Proxy (IAP) with kubectl"],
  answer:[1],
  explanation:"Authorized networks allow you to specify which IP ranges can access the cluster's public endpoint, providing secure access control."
},
{
  id:"gh-13", tags:["infrastructure-as-code"], type:"single", official:false, origin:"GitHub",
  question:"Your company wants to implement infrastructure as code. You need to create and manage Google Cloud resources using declarative configuration files. Which tool should you use?",
  options:["gcloud CLI","Cloud Console","Deployment Manager or Terraform","Cloud Shell"],
  answer:[2],
  explanation:"Deployment Manager (Google's native tool) or Terraform provide infrastructure as code capabilities with declarative configuration files."
},
{
  id:"gh-14", tags:["vpc-networking"], type:"single", official:false, origin:"GitHub",
  question:"You have a multi-tier application with web, application, and database tiers. You want to ensure that the database tier can only be accessed from the application tier. How should you configure this?",
  options:["Use firewall rules with network tags","Place each tier in separate VPCs","Use Cloud IAM roles for access control","Configure VPC peering between tiers"],
  answer:[0],
  explanation:"Network tags with firewall rules allow you to control traffic between different tiers by applying rules based on source and target tags."
},
{
  id:"gh-15", tags:["cloud-storage"], type:"single", official:false, origin:"GitHub",
  question:"Your application generates 1GB of log data per day that needs to be stored for compliance reasons for 7 years. The logs are rarely accessed after 90 days. What storage strategy should you implement?",
  options:["Cloud Storage Standard with lifecycle policy to Archive after 90 days","Cloud Storage Nearline for all data","Cloud Logging with long retention period","BigQuery for log storage and analysis"],
  answer:[0],
  explanation:"Standard storage for initial period, then lifecycle policy moves to Archive storage for long-term retention at minimal cost."
},
{
  id:"gh-16", tags:["managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"You need to migrate a large PostgreSQL database (2TB) to Google Cloud with minimal downtime. Which approach should you use?",
  options:["Use Cloud SQL import from SQL dump","Set up Cloud SQL replica and promote when ready","Use Database Migration Service","Export to Cloud Storage and import to Cloud SQL"],
  answer:[2],
  explanation:"Database Migration Service provides minimal downtime migration for large databases with continuous data replication."
},
{
  id:"gh-17", tags:["app-engine","managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"Your application running on App Engine needs to access a Cloud SQL instance. How should you configure the connection?",
  options:["Use the Cloud SQL instance's public IP address","Use the Cloud SQL Proxy","Configure VPC peering between App Engine and Cloud SQL","Use private IP with VPC connector"],
  answer:[1],
  explanation:"Cloud SQL Proxy provides secure connections from App Engine to Cloud SQL instances without exposing the database publicly."
},
{
  id:"gh-18", tags:["gke-kubernetes"], type:"single", official:false, origin:"GitHub",
  question:"You need to ensure that your GKE cluster nodes are automatically updated with the latest security patches. Which feature should you enable?",
  options:["Node auto-provisioning","Node auto-upgrade","Cluster autoscaling","Workload Identity"],
  answer:[1],
  explanation:"Node auto-upgrade automatically updates GKE nodes with the latest patches and Kubernetes versions during maintenance windows."
},
{
  id:"gh-19", tags:["load-balancing"], type:"single", official:false, origin:"GitHub",
  question:"Your company needs to implement disaster recovery for a critical application with an RTO of 4 hours and RPO of 1 hour. Which strategy should you implement?",
  options:["Regular backups to Cloud Storage","Multi-regional deployment with active-passive setup","Single region with automated backups","Multi-regional deployment with active-active setup"],
  answer:[1],
  explanation:"Active-passive multi-regional deployment can meet RTO of 4 hours with regular data replication to meet RPO of 1 hour."
},
{
  id:"gh-20", tags:["bigquery-pubsub","data-analytics-etl"], type:"single", official:false, origin:"GitHub",
  question:"You need to analyze streaming data in real-time and store the results in BigQuery. Which combination of services should you use?",
  options:["Cloud Pub/Sub → Cloud Functions → BigQuery","Cloud Pub/Sub → Dataflow → BigQuery","Cloud Storage → Cloud Functions → BigQuery","Dataflow → Cloud Pub/Sub → BigQuery"],
  answer:[1],
  explanation:"Cloud Pub/Sub ingests streaming data, Dataflow processes it in real-time, and results are stored in BigQuery for analysis."
},
{
  id:"gh-21", tags:["compute-hardening"], type:"single", official:false, origin:"GitHub",
  question:"Your organization requires that all data must be encrypted at rest and in transit. Which Google Cloud feature ensures this requirement is met by default?",
  options:["Customer-Managed Encryption Keys (CMEK)","Google-managed encryption keys","Cloud HSM","Application-level encryption"],
  answer:[1],
  explanation:"Google Cloud encrypts all data at rest and in transit by default using Google-managed encryption keys."
},
{
  id:"gh-22", tags:["cloud-storage"], type:"single", official:false, origin:"GitHub",
  question:"You need to provide temporary access to a Cloud Storage bucket for external partners. The access should expire after 24 hours. What should you use?",
  options:["Signed URLs","Service account keys","Cloud IAM temporary roles","Bucket-level permissions"],
  answer:[0],
  explanation:"Signed URLs provide time-limited access to Cloud Storage objects without requiring authentication credentials."
},
{
  id:"gh-23", tags:["compute-engine"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to perform batch processing of large datasets stored in Cloud Storage. The processing is CPU-intensive and can tolerate interruptions. Which compute option is most cost-effective?",
  options:["Compute Engine standard instances","Compute Engine preemptible instances","App Engine flexible environment","Cloud Functions"],
  answer:[1],
  explanation:"Preemptible instances offer significant cost savings (up to 80%) for fault-tolerant, batch processing workloads."
},
{
  id:"gh-24", tags:["load-balancing"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement health checks for your application load balancer. The application has a /health endpoint that returns HTTP 200 when healthy. How should you configure this?",
  options:["TCP health check on port 80","HTTP health check on /health path","HTTPS health check with SSL verification","gRPC health check"],
  answer:[1],
  explanation:"HTTP health checks can monitor specific endpoints like /health and verify the response code for application health."
},
{
  id:"gh-25", tags:["resource-hierarchy"], type:"single", official:false, origin:"GitHub",
  question:"Your team needs to deploy applications across multiple environments (dev, staging, prod) with different configurations. Which approach should you use?",
  options:["Separate projects for each environment","Same project with different regions","Resource labels to distinguish environments","Different service accounts for each environment"],
  answer:[0],
  explanation:"Separate projects provide complete isolation between environments, preventing accidental changes and enabling different access controls."
},
{
  id:"gh-26", tags:["managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"You need to configure automatic scaling for a Cloud SQL instance based on CPU utilization. Which feature should you use?",
  options:["Cloud SQL automatic storage increase","Cloud SQL read replicas","This feature is not available for Cloud SQL","Horizontal pod autoscaling"],
  answer:[2],
  explanation:"Cloud SQL does not support automatic scaling of compute resources. You can add read replicas for read scaling but not automatic vertical scaling."
},
{
  id:"gh-27", tags:["bigquery-pubsub"], type:"single", official:false, origin:"GitHub",
  question:"Your application generates large amounts of time-series data that needs to be analyzed. The data has a specific retention period of 2 years. Which storage solution should you use?",
  options:["Bigtable","BigQuery with table expiration","Cloud SQL with automated backups","Firestore with TTL"],
  answer:[1],
  explanation:"BigQuery is ideal for analytical workloads on large datasets, and table expiration can automatically manage data retention."
},
{
  id:"gh-28", tags:["gke-kubernetes"], type:"single", official:false, origin:"GitHub",
  question:"You need to ensure that your GKE pods can only pull images from your organization's Container Registry. How should you configure this?",
  options:["Use Binary Authorization","Configure Pod Security Policies","Set up Private Google Access","Use Workload Identity"],
  answer:[0],
  explanation:"Binary Authorization ensures that only verified container images can be deployed to GKE clusters."
},
{
  id:"gh-29", tags:["managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to store configuration data that is accessed frequently but changes rarely. The data needs to be available globally with low latency. Which solution should you use?",
  options:["Cloud Storage with global bucket","Firestore in Native mode with global replication","Cloud SQL with read replicas in multiple regions","Memorystore for Redis with global replication"],
  answer:[1],
  explanation:"Firestore in Native mode provides global replication, low latency access, and is perfect for configuration data."
},
{
  id:"gh-30", tags:["app-engine"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement a deployment strategy that allows you to test new versions with a small percentage of users before full rollout. Which approach should you use?",
  options:["Blue-green deployment","Rolling update","Canary deployment","Recreate deployment"],
  answer:[2],
  explanation:"Canary deployment allows you to route a small percentage of traffic to the new version for testing before full rollout."
},
{
  id:"gh-31", tags:["resource-hierarchy"], type:"single", official:false, origin:"GitHub",
  question:"Your organization needs to ensure that certain VM instances can only be created in specific regions due to data residency requirements. How should you enforce this?",
  options:["Use Organization Policy constraints","Configure IAM roles with regional restrictions","Use VPC firewall rules","Set up custom machine types"],
  answer:[0],
  explanation:"Organization Policy constraints can restrict resource creation to specific regions across the entire organization."
},
{
  id:"gh-32", tags:["bigquery-pubsub"], type:"single", official:false, origin:"GitHub",
  question:"You need to migrate data from an on-premises database to BigQuery. The data transfer should happen regularly and automatically. Which service should you use?",
  options:["BigQuery Data Transfer Service","Cloud Dataflow","Cloud Composer","gsutil command-line tool"],
  answer:[0],
  explanation:"BigQuery Data Transfer Service provides automated, scheduled data transfers from various sources to BigQuery."
},
{
  id:"gh-33", tags:["gke-kubernetes"], type:"single", official:false, origin:"GitHub",
  question:"Your application running on GKE needs to access secrets like API keys and passwords. What is the most secure way to manage these secrets?",
  options:["Store in ConfigMaps","Use Kubernetes Secrets","Use Google Secret Manager","Hardcode in container images"],
  answer:[2],
  explanation:"Google Secret Manager provides centralized, secure secret management with auditing and access controls."
},
{
  id:"gh-34", tags:["vpc-networking"], type:"single", official:false, origin:"GitHub",
  question:"You need to set up a VPN connection between your on-premises network and Google Cloud. The connection should be highly available. Which solution should you implement?",
  options:["Cloud VPN with single tunnel","Cloud VPN Gateway with multiple tunnels","Dedicated Interconnect","Partner Interconnect"],
  answer:[1],
  explanation:"Cloud VPN Gateway with multiple tunnels provides high availability through redundant connections."
},
{
  id:"gh-35", tags:["instance-groups"], type:"single", official:false, origin:"GitHub",
  question:"Your web application experiences traffic spikes during specific hours. You want to automatically scale the number of instances based on incoming requests. Which metric should you use for autoscaling?",
  options:["CPU utilization","Memory usage","HTTP request rate","Disk I/O"],
  answer:[2],
  explanation:"HTTP request rate directly correlates with application load and is the most appropriate metric for web application scaling."
},
{
  id:"gh-36", tags:["cloud-operations"], type:"single", official:false, origin:"GitHub",
  question:"You need to provide your development team with access to production logs without giving them access to production resources. How should you configure this?",
  options:["Export logs to Cloud Storage and provide access to the bucket","Create custom IAM role with Logs Viewer permission only","Use log sinks to send logs to a separate project","Provide read-only access to the production project"],
  answer:[2],
  explanation:"Log sinks can export logs to a separate project where developers can have appropriate access without accessing production resources."
},
{
  id:"gh-37", tags:["cloud-run-functions"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to process images uploaded by users. The processing is CPU-intensive and can take several minutes. Which architecture should you implement?",
  options:["Synchronous processing in the web application","Cloud Functions triggered by Cloud Storage events","Cloud Tasks with worker instances processing the queue","App Engine background threads"],
  answer:[2],
  explanation:"Cloud Tasks with worker instances allows for reliable, asynchronous processing of long-running, CPU-intensive tasks."
},
{
  id:"gh-38", tags:["vpc-networking"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement network segmentation for a multi-tier application where each tier should only communicate with adjacent tiers. Which approach should you use?",
  options:["Separate VPC for each tier","Subnets with firewall rules and network tags","VPC peering between tiers","Shared VPC with different projects"],
  answer:[1],
  explanation:"Subnets with firewall rules and network tags provide granular control over inter-tier communication within a single VPC."
},
{
  id:"gh-39", tags:["managed-databases"], type:"single", official:false, origin:"GitHub",
  question:"Your application requires a managed database that supports ACID transactions across multiple rows and tables. Which Google Cloud database service should you use?",
  options:["Firestore in Datastore mode","Bigtable","Cloud SQL","Memorystore"],
  answer:[2],
  explanation:"Cloud SQL supports full ACID transactions across multiple rows and tables, making it suitable for relational data requirements."
},
{
  id:"gh-40", tags:["cloud-run-functions","iam"], type:"single", official:false, origin:"GitHub",
  question:"You need to ensure that your Cloud Function can only be invoked by authenticated users from your organization. How should you configure this?",
  options:["Use IAM to control access to the function","Implement authentication in the function code","Use VPC firewall rules","Deploy the function in a private subnet"],
  answer:[0],
  explanation:"Cloud Functions can be secured using IAM roles and policies to control who can invoke the function."
},
{
  id:"gh-41", tags:["cloud-operations"], type:"single", official:false, origin:"GitHub",
  question:"Your organization needs to audit all API calls made to Google Cloud services. Which service provides this capability?",
  options:["Cloud Logging","Cloud Monitoring","Cloud Audit Logs","Cloud Security Scanner"],
  answer:[2],
  explanation:"Cloud Audit Logs automatically records API calls and administrative activities across Google Cloud services."
},
{
  id:"gh-42", tags:["data-analytics-etl"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement a data pipeline that processes streaming data, performs transformations, and stores results in multiple destinations. Which service should you use?",
  options:["Cloud Composer","Cloud Dataflow","Cloud Functions","Cloud Scheduler"],
  answer:[1],
  explanation:"Cloud Dataflow is designed for stream and batch data processing with support for multiple output destinations."
},
{
  id:"gh-43", tags:["service-accounts"], type:"single", official:false, origin:"GitHub",
  question:"Your application running on Compute Engine needs to access multiple Google Cloud APIs. What is the recommended way to authenticate?",
  options:["Store service account keys on the VM","Use the Compute Engine default service account","Create a custom service account with minimal required permissions","Use gcloud auth login on each VM"],
  answer:[2],
  explanation:"Custom service accounts with minimal required permissions follow the principle of least privilege for secure access."
},
{
  id:"gh-44", tags:["load-balancing"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement a disaster recovery solution that can recover your application in a different region within 2 hours. Which approach should you use?",
  options:["Regular backups to Cloud Storage","Continuous replication to standby region","Weekly snapshots of all resources","Multi-regional active-active deployment"],
  answer:[1],
  explanation:"Continuous replication to a standby region enables rapid recovery within the required 2-hour timeframe."
},
{
  id:"gh-45", tags:["specialized-platform"], type:"single", official:false, origin:"GitHub",
  question:"Your team needs to deploy a machine learning model for real-time predictions with automatic scaling. Which service should you use?",
  options:["AI Platform Prediction","Cloud Functions","Compute Engine with autoscaling","Cloud Run"],
  answer:[0],
  explanation:"AI Platform Prediction (now part of Vertex AI) is specifically designed for serving ML models with automatic scaling."
},
{
  id:"gh-46", tags:["gke-kubernetes"], type:"single", official:false, origin:"GitHub",
  question:"You need to ensure that traffic between your application tiers is encrypted. The application runs on GKE. Which approach should you implement?",
  options:["Use HTTPS for all inter-service communication","Implement Istio service mesh with mTLS","Configure VPC firewall rules","Use private IP addresses only"],
  answer:[1],
  explanation:"Istio service mesh provides automatic mutual TLS (mTLS) for encrypting traffic between services in GKE."
},
{
  id:"gh-47", tags:["cloud-storage"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to store and retrieve large binary files (videos, images) with global access and high availability. Which storage solution should you use?",
  options:["Cloud SQL with binary data columns","Cloud Storage with multi-regional buckets","Persistent disks attached to Compute Engine","Filestore with global access"],
  answer:[1],
  explanation:"Cloud Storage with multi-regional buckets provides global access, high availability, and is optimized for large binary files."
},
{
  id:"gh-48", tags:["apis-quotas-billing"], type:"single", official:false, origin:"GitHub",
  question:"You need to implement cost controls to prevent unexpected charges in your Google Cloud project. Which approach should you use?",
  options:["Set up billing alerts only","Use budget alerts with Cloud Functions for automated actions","Monitor usage with Cloud Monitoring","Set organization policy constraints"],
  answer:[1],
  explanation:"Budget alerts combined with Cloud Functions can provide proactive cost control through automated responses to spending thresholds."
},
{
  id:"gh-49", tags:["bigquery-pubsub"], type:"single", official:false, origin:"GitHub",
  question:"Your application needs to perform complex analytical queries on large datasets with sub-second response times. Which service should you use?",
  options:["BigQuery","Cloud SQL","Bigtable","Firestore"],
  answer:[0],
  explanation:"BigQuery is designed for complex analytical queries on large datasets with fast query performance."
},
{
  id:"gh-50", tags:["cloud-run-functions"], type:"single", official:false, origin:"GitHub",
  question:"You need to migrate a monolithic application to microservices architecture on Google Cloud. The migration should be done gradually. Which approach should you use?",
  options:["Rewrite the entire application at once","Use the Strangler Fig pattern with Cloud Endpoints","Deploy everything on App Engine flexible environment","Use Cloud Functions for all microservices"],
  answer:[1],
  explanation:"The Strangler Fig pattern allows gradual migration by routing requests between old and new services, with Cloud Endpoints managing the API gateway."
},
{
  id:"gh-51", tags:["resource-hierarchy"], type:"single", official:false, origin:"GitHub",
  question:"TechCorp has 500 employees across 3 departments (Engineering, Marketing, Sales). They're migrating to Google Cloud and need to ensure proper resource isolation and billing separation. Engineering needs full access to development resources, Marketing needs limited compute access, and Sales only needs BigQuery access for analytics.\n\nWhat is the most appropriate organizational structure?",
  options:["Single project with IAM roles assigned to individual users","One project per department with organization-level IAM policies","Folders for each department containing respective projects, with inherited IAM policies","Single project with resource labels for department identification"],
  answer:[2],
  explanation:"Folders provide hierarchical organization with inherited IAM policies, enabling department-level access control while maintaining centralized governance."
},
{
  id:"gh-52", tags:["cloud-operations","iam"], type:"single", official:false, origin:"GitHub",
  question:"FinanceFlow processes sensitive financial data and must comply with strict audit requirements. They need to track all administrative actions across their 15 Google Cloud projects, ensure proper access reviews, and automatically disable unused service accounts after 90 days.\n\nWhat combination of services should they implement?",
  options:["Cloud Audit Logs + Cloud Asset Inventory + Cloud Scheduler for automation","Cloud Logging + IAM Recommender + Organization Policy Service","Cloud Security Center + Access Transparency + Cloud Functions","Cloud Audit Logs + IAM Recommender + Cloud Scheduler for automation"],
  answer:[3],
  explanation:"Cloud Audit Logs tracks all admin actions, IAM Recommender identifies unused accounts, and Cloud Scheduler can automate the 90-day cleanup process."
},
{
  id:"gh-53", tags:["cloud-identity-iam-ops"], type:"single", official:false, origin:"GitHub",
  question:"StartupXYZ is growing rapidly from 10 to 100 employees. They currently manage user accounts manually but need to automate user provisioning/deprovisioning and integrate with their existing Active Directory for single sign-on. New employees should automatically get appropriate Cloud Console access based on their department.\n\nWhat solution should they implement?",
  options:["Cloud Identity with GCDS (Google Cloud Directory Sync) and automated provisioning","Firebase Authentication with custom user management","Manual IAM management with Google Workspace integration","Third-party identity provider with custom API integration"],
  answer:[0],
  explanation:"Cloud Identity with GCDS provides AD integration, automated provisioning, and department-based access assignment through group membership."
},
{
  id:"gh-54", tags:["apis-quotas-billing"], type:"single", official:false, origin:"GitHub",
  question:"EcommerceGiant expects their Black Friday traffic to increase API calls by 1000x. They use 15 different Google Cloud APIs across their microservices. Currently, they're hitting quota limits during traffic spikes, causing service failures.\n\nWhat proactive approach should they take?",
  options:["Contact Google Support for automatic quota increases during events","Request quota increases for all APIs based on projected usage and implement monitoring","Implement request queuing and retry logic in applications","Cache API responses to reduce quota consumption"],
  answer:[1],
  explanation:"Proactive quota increase requests based on projected usage prevents service failures, with monitoring to track actual consumption."
},
{
  id:"gh-55", tags:["resource-hierarchy","apis-quotas-billing"], type:"single", official:false, origin:"GitHub",
  question:"GlobalManufacturing operates in 25 countries with varying data residency laws. They need to ensure data for EU customers stays in EU regions, US data in US regions, etc. They also need consolidated billing across all regions but separate cost tracking per country.\n\nHow should they structure their billing and projects?",
  options:["Single billing account with projects per country, using labels for cost allocation","Multiple billing accounts per region with consolidated reporting","Single billing account with folders per region containing country-specific projects","Separate billing accounts per country with manual cost aggregation"],
  answer:[2],
  explanation:"Single billing account enables consolidated billing, while folders per region with country projects ensure data residency compliance and granular cost tracking."
},
{
  id:"gh-56", tags:["cloud-operations","iam"], type:"single", official:false, origin:"GitHub",
  question:"HealthTech processes PHI (Protected Health Information) and needs to meet HIPAA compliance. They require detailed audit trails of who accessed what data when, automatic alerts for unusual access patterns, and quarterly access reviews for all personnel.\n\nWhat monitoring and compliance setup should they implement?",
  options:["Cloud Audit Logs + Security Command Center + IAM Recommender with scheduled reports","Cloud Logging + Cloud Monitoring + manual quarterly reviews","Access Transparency + Cloud DLP + custom alerting solution","VPC Flow Logs + Cloud Security Scanner + automated compliance reports"],
  answer:[0],
  explanation:"Cloud Audit Logs provides detailed access trails, Security Command Center detects unusual patterns, and IAM Recommender supports quarterly access reviews."
},
{
  id:"gh-57", tags:["resource-hierarchy"], type:"single", official:false, origin:"GitHub",
  question:"DevCorp has development, staging, and production environments. Developers need full access to dev, limited access to staging, and read-only access to production logs. They want to prevent accidental resource creation in production and ensure staging mirrors production configuration.\n\nWhat is the best access control strategy?",
  options:["Separate projects for each environment with custom IAM roles and Organization Policies","Single project with resource labels and conditional IAM bindings","Environment-specific service accounts with role inheritance","VPC-based isolation with firewall rules for access control"],
  answer:[0],
  explanation:"Separate projects provide complete isolation, custom IAM roles enable granular permissions, and Organization Policies prevent accidental production changes."
},
{
  id:"gh-58", tags:["cloud-storage"], type:"single", official:false, origin:"GitHub",
  question:"MultiRegionCorp operates globally and needs cost optimization. They notice their Cloud Storage costs are high because data is stored in Standard class but accessed infrequently after 30 days, and rarely after 1 year. They need automatic cost optimization without manual intervention.\n\nWhat storage lifecycle strategy should they implement?",
  options:["Manual monthly reviews and storage class changes","Lifecycle policies: Standard → Nearline (30 days) → Coldline (365 days) → Archive (7 years)","Object Lifecycle Management with custom Cloud Functions","Regular data analysis and automated gsutil commands"],
  answer:[1],
  explanation:"Lifecycle policies automatically transition data between storage classes based on access patterns, optimizing costs without manual intervention."
},
{
  id:"gh-59", tags:["apis-quotas-billing","resource-hierarchy"], type:"single", official:false, origin:"GitHub",
  question:"CloudNative startup has 5 microservices that need different APIs enabled. Service A needs Compute Engine API, Service B needs BigQuery API, Service C needs both plus Cloud Storage API. They want to follow the principle of least privilege and minimize API attack surface.\n\nHow should they manage API enablement?",
  options:["Enable all APIs at organization level for consistency","Create separate projects for each service with only required APIs enabled","Single project with all APIs enabled but restricted by service accounts","Use API keys to control which services can access which APIs"],
  answer:[1],
  explanation:"Separate projects with only required APIs enabled follows least privilege principle and minimizes attack surface per service."
},
{
  id:"gh-60", tags:["apis-quotas-billing"], type:"single", official:false, origin:"GitHub",
  question:"DataAnalytics company processes customer data and needs to export billing data to BigQuery for cost analysis, set up alerts when monthly spend exceeds $10,000, and automatically pause non-critical workloads when budget reaches 90% of limit.\n\nWhat billing configuration should they implement?",
  options:["Billing export to BigQuery + Budget alerts + Cloud Functions for workload management","Billing API integration + Cloud Monitoring alerts + Manual intervention procedures","Cost optimization recommendations + Committed use discounts + Resource quotas","Billing dashboard monitoring + Email notifications + Scheduled instance shutdowns"],
  answer:[0],
  explanation:"Billing export enables analysis, budget alerts provide notifications, and Cloud Functions can automate workload management based on spend thresholds."
},

];

if (typeof module !== "undefined") { module.exports = QUESTION_BANK; }
