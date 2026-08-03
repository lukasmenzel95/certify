---
tags:
  - gcp-ace
  - compute
  - serverless
  - cloud-run
  - cloud-functions
video-timestamp: "03:03:50 - 03:37:00"
related:
  - "[[08-App-Engine]]"
  - "[[cheatsheet-compute-comparison]]"
sources:
  - "https://cloud.google.com/blog/topics/developers-practitioners/cloud-run-story-serverless-containers"
  - "https://cloud.google.com/blog/topics/developers-practitioners/learn-cloud-functions-snap"
  - "https://cloud.google.com/knative"
---

# Chapter 9 — Cloud Run & Cloud Functions

## Cloud Run — concept

Deploys **containers** (or, via "Cloud Run functions," serverless functions — Cloud Functions v2 is actually built on top of Cloud Run under the hood). Deployment sources: a prebuilt container image (e.g. from Docker Hub or Artifact Registry), a connected source repo (with Cloud Build handling the image build automatically), or direct source deploy via `gcloud run deploy --source`.

Key configuration knobs (from console hands-on walkthrough):
- **Authentication**: "Use IAM to authenticate incoming requests" (default, secure) vs. "Allow unauthenticated invocations" (public). Toggle-able after deployment too.
- **Billing model**: request-based (more serverless-like, scales with actual traffic) vs. instance-based.
- **Autoscaling**: set a minimum instance count (e.g. 1, to avoid cold starts) alongside the request-based billing model.
- **Ingress control**: allow traffic from anywhere, or restrict to your project/Shared VPC/VPC Service Controls perimeter for internal-only access.
- **Container port**: services must listen on the port Cloud Run expects — **default 8080**; must bind to `0.0.0.0`, not `localhost`, or the platform can't reach it.
- **Cloud SQL connections**: can be attached directly in the Cloud Run service config to let the service reach a Cloud SQL instance without extra networking setup.
- Cloud Run services get a stable HTTPS endpoint by default.
- Container registries: GCP has both an older **Container Registry** and the newer **Artifact Registry** — Artifact Registry is the modern one; expect it to be the one referenced in current docs/exam content.
- **No vendor lock-in**: Cloud Run implements the open **Knative Serving API** on standard OCI containers — a Cloud Run service can be redeployed on-prem or on another cloud's Knative-compatible runtime without rewriting it.

### Ways to trigger a Cloud Run service

Good to know these exist as distinct options, since exam scenarios often describe the trigger rather than naming it:

- **HTTPS requests** — the default; every service gets a stable HTTPS URL.
- **gRPC** — for fast internal service-to-service calls (protocol buffers, notably quicker than plain REST).
- **WebSockets** — supported with no extra configuration, for streaming/chat-style apps.
- **Pub/Sub push** — a subscription pushes messages to the service as HTTP requests (e.g. react to a Cloud Storage upload event or process an operations-suite log export).
- **Cloud Scheduler** — securely fires the service on a cron-style schedule (backups, nightly cleanup jobs, recurring report generation).
- **Cloud Tasks** — enqueues work for the service to process asynchronously (smoothing traffic spikes, offloading slow background work, rate-limiting calls to a downstream API).
- **Eventarc** — routes events from 60+ Google Cloud sources (e.g. a Cloud Storage or BigQuery audit-log event) straight to the service.

### Cloud Run vs. Cloud Functions — the practical differences

Both are fully managed, autoscaling, HTTP/event-driven serverless compute — but they diverge in a few concrete, testable ways:

| | Cloud Run | Cloud Functions |
|---|---|---|
| What you deploy | Any container image, any language/runtime | A single function, limited language list |
| Custom executables/system libraries | Supported | Not supported |
| Max request timeout | Up to 60 minutes | Up to 9 minutes |
| Concurrency per instance | Multiple concurrent requests by default | One request at a time |

The concurrency difference matters for cost/latency at scale: Cloud Run handling several requests per instance concurrently is generally cheaper and lower-latency at high volume than Cloud Functions' one-at-a-time model.

## Cloud Run revisions and traffic splitting

Every time you deploy a new version of a Cloud Run service (a new container image, or a config change), Cloud Run creates a new **revision** — an immutable, versioned snapshot of that service configuration. Revisions are the unit Cloud Run actually routes traffic to; the "service" itself is really just a stable name/URL/config wrapper around one or more revisions.

- By default, a new revision that deploys successfully immediately receives **100% of traffic**, replacing the previous revision entirely — a simple rolling-forward deploy.
- You can instead **split traffic** across multiple revisions by percentage — e.g. 90% to the current stable revision and 10% to a newly deployed candidate — which is how canary releases and gradual rollouts are done on Cloud Run without any separate load balancer or feature-flag system.
- Traffic can be assigned either to **named revisions** (pinning a percentage to a specific revision by its ID) or to **tags** (a human-readable label you assign to a revision, like `canary` or `green`, which also gets its own unique URL for direct testing before it receives any percentage of the main traffic split).
- Rolling back is just re-splitting traffic back to 100% on the previous known-good revision — since old revisions aren't deleted automatically, a rollback doesn't require a new deployment.
- This maps directly to the exam guide's "adjusting application traffic splitting parameters" and "deploying new versions of an application" operational tasks for Cloud Run — expect scenario questions framed as "how do you safely roll out a new version" or "how do you test a candidate version before it's live," both of which point at tagged revisions and percentage-based traffic splitting rather than deploying straight to 100%.

## Cloud Functions — concept

Now effectively unified with Cloud Run ("Cloud Run functions") — you write just a **function** (in Ruby, Python, JavaScript, PHP, and others) rather than a full containerized service, and GCP handles wrapping it. Under the hood it still runs as a container listening on a port, so the same port/binding rules apply as Cloud Run. Deploy via `gcloud run deploy` / `gcloud functions deploy`, specifying language runtime version, entry-point/handler function name, and source location.

Practical note from the walkthrough: base images for language runtimes (e.g. Ruby) can lag or mismatch between what's documented and what's actually being pulled — deployment failures around "container failed to start and listen on port" are common troubleshooting territory; testing the container locally (`docker run -p 8080:8080 <image>`) before deploying is a good sanity check when a deploy silently fails to serve traffic.

**Access control for functions**: IAM controls *who* (which users/service accounts) can invoke a function; **VPC Service Controls** additionally lets you restrict access by *network location* — the two are complementary, not alternatives.

**Firebase Functions vs. Cloud Functions**: same underlying platform, slightly different developer experience — Firebase Functions are authored/deployed from the Firebase console/CLI and use the Firebase local emulator, while Cloud Functions are deployed via `gcloud`/console and use the Functions Framework for local testing. If you're already a Firebase developer, Firebase Functions is the natural choice; otherwise, plain Cloud Functions.

## Build, registry and API-front-door services

Three adjacent services that appear in Cloud Run/Functions scenarios but are products in their own right:

- **Cloud Build** — Google's managed CI/CD service. It builds container images from source (triggered by a push to Cloud Source Repositories, GitHub, or Bitbucket), runs tests, and deploys. It is the answer to "automatically build and deploy when code is pushed to a Git repository." Build steps are defined in `cloudbuild.yaml`; **Cloud Deploy** layers managed progressive delivery (dev→staging→prod pipelines) on top.
- **Artifact Registry** — the current home for container images *and* language packages (Maven, npm, Python, Go, apt/yum). It replaces the older **Container Registry**, supports regional/multi-regional repositories, CMEK, and integrated **vulnerability scanning** whose results feed Binary Authorization (see [[33-Security-and-Governance-Services]]). Typical container flow: build image → push to Artifact Registry → reference it from a Cloud Run deploy or a Kubernetes Deployment manifest → `kubectl apply`.
- **API Gateway** and **Cloud Endpoints** — managed API front doors that sit in front of Cloud Run, Cloud Functions, App Engine or GKE backends and provide authentication (API keys, JWT/OIDC), quota enforcement, rate limiting, and monitoring from an OpenAPI spec. They are the standard answer when a scenario needs a managed, versioned API surface — including incremental monolith-to-microservices migrations (the **Strangler Fig** pattern), where the gateway routes some paths to the legacy backend and others to new services.

## Event triggers, in more detail

Cloud Storage and Firestore expose **native event triggers** that invoke a function directly, with no polling and no log export in between — which is why they win "minimal setup, near real time" questions against a Cloud Scheduler + BigQuery-export design.

Cloud Storage event types are worth knowing by name:

| Event | Fires when |
|---|---|
| `google.cloud.storage.object.v1.finalized` (**object finalize**) | A new object is written, or an existing one is overwritten — the standard "process each upload" trigger |
| `...object.v1.deleted` | An object is deleted (or a version is removed) |
| `...object.v1.archived` | A live version becomes non-current (versioned buckets) |
| `...object.v1.metadataUpdated` | Object metadata changes |

The canonical serverless pipeline for user uploads is therefore: **upload to Cloud Storage → object-finalize trigger → Cloud Function/Cloud Run transforms the file → write the result back to Cloud Storage.** This is the lowest-cost, lowest-ops design for image/video transformation at scale, and it beats polling, cron jobs, or a always-on VM in those questions.

**Cloud Tasks vs. Pub/Sub vs. Cloud Scheduler**, since all three "invoke something later":

- **Cloud Scheduler** — managed cron. Fires on a schedule (`*/45 * * * *`, `0 1 * * *`), targeting HTTP endpoints, Pub/Sub topics, or App Engine. The answer for "run this job every N minutes / at a fixed time."
- **Cloud Tasks** — an explicit, per-task queue: the caller names a specific target endpoint and controls scheduling, rate limits, retries, and deduplication. The answer for offloading slow work (CPU-heavy image processing), smoothing spikes, or rate-limiting calls to a fragile downstream API.
- **Pub/Sub** — implicit fan-out: publish an event, any number of independent subscribers react. The answer for decoupled event distribution.

## Exam-relevant takeaways

- Cloud Run = containers (any language/runtime you can containerize); Cloud Functions = single functions in supported language runtimes — but both are now unified under the same underlying Cloud Run platform.
- Both are HTTP-triggered by default and both support IAM-based or public (`allUsers`) invocation control — ties back to the `allUsers`/`allAuthenticatedUsers` IAM principal concept from [[03-IAM-Fundamentals]].
- Know that Cloud Run supports request-based (scale-to-zero-friendly) vs. instance-based billing — a distractor pairing similar to App Engine Standard vs. Flexible.
- Containers must bind to `0.0.0.0` on the expected port (default 8080) — a classic "why isn't my deploy working" gotcha likely to appear in troubleshooting-style questions.
- Every deploy creates a new immutable **revision**; traffic splitting by percentage across revisions (optionally via named **tags** with their own test URL) is how canary/gradual rollouts and instant rollbacks work on Cloud Run — no separate load balancer needed.
- Know the trigger menu (HTTPS, gRPC, WebSockets, Pub/Sub push, Cloud Scheduler, Cloud Tasks, Eventarc) — a scenario naming one of these is usually just describing "how do you invoke Cloud Run," not asking about a separate product.
- Cloud Run vs. Cloud Functions comparison table (timeout 60 vs 9 min, multi- vs single-concurrency, any container vs limited-language snippets) is a classic direct-comparison exam pairing.

- **Cloud Build** is the managed CI/CD answer for "build and deploy automatically on git push"; **Artifact Registry** is the current image/package registry (Container Registry is legacy); **API Gateway / Cloud Endpoints** is the managed API front door, including for Strangler-Fig monolith migrations.
- Cloud Storage **object-finalize** triggers are the canonical "process every upload" mechanism — upload → trigger → function transforms → write result back. It beats polling, cron, and always-on VMs on both cost and setup.
- Cloud Scheduler (cron) vs. Cloud Tasks (explicit per-task queue with rate limits and retries) vs. Pub/Sub (implicit fan-out to independent subscribers) — three different "invoke later" tools.

See also: [[08-App-Engine]], [[cheatsheet-compute-comparison]]
