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

];

if (typeof module !== "undefined") { module.exports = QUESTION_BANK; }
