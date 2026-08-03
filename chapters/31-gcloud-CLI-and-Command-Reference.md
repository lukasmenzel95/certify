---
tags:
  - gcp-ace
  - gcloud
  - cli
  - kubectl
  - reference
video-timestamp: "external-reference"
related:
  - "[[07-GCP-Interfaces]]"
  - "[[21-Infrastructure-as-Code]]"
  - "[[18-GKE-Fundamentals]]"
sources:
  - "https://cloud.google.com/sdk/gcloud/reference"
  - "https://cloud.google.com/sdk/docs/configurations"
  - "https://cloud.google.com/storage/docs/gsutil"
---

# Chapter 31 — `gcloud`, `kubectl` & CLI Command Reference

[[07-GCP-Interfaces]] introduces *which* tools exist. This chapter covers the specific commands the exam expects you to recognize on sight — a meaningful slice of ACE questions are "which command does X," and the answer options differ by a single subcommand or flag.

## Setup and authentication

- `gcloud init` — interactive first-run setup: authenticates, picks a project, sets a default region/zone. Creates a **configuration** (see below).
- `gcloud auth login` — authenticate as a *user* account in the browser.
- `gcloud auth activate-service-account --key-file=KEY.json` — authenticate as a *service account* from an exported key.
- `gcloud auth application-default login` — set up Application Default Credentials for local client-library code (distinct from `gcloud auth login`, which only authenticates the CLI itself).
- `gcloud config set project PROJECT_ID`, `gcloud config set compute/region REGION`, `gcloud config set compute/zone ZONE` — set individual properties.
- `gcloud config list` — show the properties of the **currently active** configuration.
- `gcloud components update` / `install` — manage SDK components.

## Named configurations — the multi-account/multi-project mechanism

A **configuration** is a named bundle of `gcloud` properties (account, project, region, zone). It's the supported way to work against several accounts or projects without re-authenticating each time — and it appears in exam questions phrased as "you have one account in the default region and another in a non-default region."

| Command | Purpose |
|---|---|
| `gcloud config configurations create NAME` | Create a new named configuration |
| `gcloud config configurations list` | List all configurations, showing which is active |
| `gcloud config configurations activate NAME` | Switch the active configuration |
| `gcloud config configurations describe NAME` | **Inspect a configuration without activating it** — the fewest-steps answer when you need to read settings for a config that isn't currently active |
| `gcloud config configurations delete NAME` | Remove one |

The exam distinction worth holding onto: `describe` reads a *non-active* configuration in one step; `activate` then `config list` is two steps and changes your working state. Also note `--configuration=NAME` can be appended to any single command to run it under a different configuration without switching.

## Compute Engine

- `gcloud compute instances create NAME --machine-type=... --zone=...` — create a VM. `--custom-cpu`/`--custom-memory` define a custom machine type; `--service-account=` attaches a service account; `--metadata-from-file startup-script=...` supplies a startup script.
- `gcloud compute instances list | describe | start | stop | delete`
- `gcloud compute instances add-metadata NAME --metadata enable-oslogin=TRUE` — turn on OS Login for one instance.
- `gcloud compute ssh INSTANCE` — SSH in. **If no SSH key exists it generates one and pushes the public key to metadata (or uses OS Login if enabled)** — which is why "no one has pre-existing SSH keys" is not a blocker for either this command or the console's browser SSH button. `--tunnel-through-iap` forces IAP TCP forwarding; `--internal-ip` connects over the internal address.
- `gcloud compute addresses create NAME --region=REGION --addresses=10.150.2.33 --subnet=SUBNET` — reserve a **static internal** IP at a specific address. Omit `--subnet`/`--addresses` and add `--global` for a global static external IP.
- `gcloud compute disks create | snapshots create | images create`
- `gcloud compute instance-templates create` then `gcloud compute instance-groups managed create ... --template=... --size=N`
- `gcloud compute instance-groups managed rolling-action start-update --version=template=NEW --max-surge=1 --max-unavailable=0` — the rolling-update command (see [[15-Instance-Templates-and-Groups]]).
- `gcloud compute firewall-rules create NAME --allow=tcp:8080,tcp:3389 --target-tags=TAG --source-ranges=...`

## IAM and service accounts

- `gcloud projects get-iam-policy PROJECT_ID` / `set-iam-policy PROJECT_ID policy.json`
- `gcloud projects add-iam-policy-binding PROJECT_ID --member='group:x@example.com' --role='roles/bigquery.dataViewer'` — the everyday grant command. `remove-iam-policy-binding` is its inverse.
- `gcloud iam service-accounts create | list | describe | delete`
- `gcloud iam service-accounts keys create key.json --iam-account=SA_EMAIL` — export a user-managed key (avoid when a workload can just have the SA attached).
- `gcloud iam roles create | update | copy | list | delete` — custom role management. **`gcloud iam roles copy --source=... --destination-project=...` is the fewest-steps way to replicate an existing custom role configuration into a new project** (e.g. cloning dev's roles into a new prod project).
- `gcloud resource-manager folders / org-policies ...` — folder and organization policy management.
- `gcloud services enable SERVICE.googleapis.com` / `gcloud services list --available` — enable an API on a project (see [[04-APIs-and-Quotas]]).

## App Engine

- `gcloud app create --region=REGION` — creates the app. **The region is permanent and there is exactly one App Engine application per project.**
- `gcloud app deploy [app.yaml]` — deploy a new version. By default it promotes the new version to receive **100% of traffic**; `--no-promote` deploys without shifting traffic, and `--version=ID` names it explicitly.
- `gcloud app versions list | delete`
- `gcloud app versions migrate VERSION` — move all traffic to a specific version.
- `gcloud app services set-traffic SERVICE --splits=v1=0.97,v2=0.03` — percentage traffic splitting (the canary mechanism, see [[08-App-Engine]]).
- `gcloud app browse | logs tail`

## GKE and `kubectl`

- `gcloud container clusters create NAME --num-nodes=N` (Standard) or `gcloud container clusters create-auto NAME` (Autopilot).
- `gcloud container clusters get-credentials NAME --region=...` — writes cluster credentials into your kubeconfig; **required before `kubectl` will talk to the cluster.**
- `gcloud container node-pools create | list | delete`
- `gcloud container clusters upgrade NAME --node-pool=POOL`

`kubectl` context commands matter because one kubeconfig usually holds several clusters:

| Command | Purpose |
|---|---|
| `kubectl config get-contexts` | List every cluster/user/namespace context, marking the current one |
| `kubectl config current-context` | Show just the active context |
| `kubectl config use-context NAME` | Switch which cluster subsequent commands target |
| `kubectl config view` | Print the merged kubeconfig |

Workload commands: `kubectl apply -f manifest.yaml`, `kubectl get pods -o wide`, `kubectl get pods -l app=nginx`, `kubectl describe pod NAME`, `kubectl logs POD`, `kubectl exec -it POD -- /bin/sh`, `kubectl scale deployment NAME --replicas=5`, `kubectl autoscale deployment NAME --min=2 --max=10 --cpu-percent=70`, `kubectl expose deployment NAME --type=LoadBalancer --port=80`, `kubectl rollout status|undo deployment/NAME`.

## Cloud Storage — `gcloud storage` and `gsutil`

`gcloud storage` is the modern CLI surface; `gsutil` is the long-standing one and still appears in exam wording.

| Task | `gsutil` | `gcloud storage` |
|---|---|---|
| Copy objects | `gsutil cp` / `gsutil -m cp -r` (parallel) | `gcloud storage cp` |
| Sync a directory | `gsutil rsync -r` | `gcloud storage rsync -r` |
| Change storage class in place | `gsutil rewrite -s nearline gs://bucket/**` | `gcloud storage objects update --storage-class=` |
| Set lifecycle config | `gsutil lifecycle set config.json gs://bucket` | `gcloud storage buckets update --lifecycle-file=` |
| Generate a signed URL | `gsutil signurl` | `gcloud storage sign-url` |
| Grant IAM on a bucket | `gsutil iam ch` | `gcloud storage buckets add-iam-policy-binding` |

Guidance from [[26-Data-Analytics-and-ETL-Services]] still applies: the CLI is for ad-hoc/scripted transfers up to a few TB; **Storage Transfer Service** for anything recurring or large; **Transfer Appliance** when the dataset is too big for the network.

## BigQuery — the `bq` CLI

- `bq query --use_legacy_sql=false 'SELECT ...'`
- **`bq query --dry_run`** — validates the query and reports how many **bytes it would scan** without running it or incurring cost. Pair it with the **Pricing Calculator** to convert bytes-scanned into a dollar estimate before running an expensive on-demand query.
- `bq load --source_format=CSV dataset.table gs://bucket/file.csv`
- `bq mk --table --expiration=SECONDS dataset.table` — table expiration; `bq mk -d --default_table_expiration=` sets a dataset-wide default.
- `bq ls | show | rm`
- `bq extract dataset.table gs://bucket/out-*.csv`

## Deployment Manager and Terraform

Deployment Manager is legacy (see [[21-Infrastructure-as-Code]]) but its commands still appear in question banks:

- `gcloud deployment-manager deployments create NAME --config config.yaml`
- **`gcloud deployment-manager deployments update NAME --config config.yaml`** — apply a changed configuration to an **existing** deployment without recreating it, and without downtime for unchanged resources.
- `gcloud deployment-manager deployments create/update ... --preview` then `gcloud deployment-manager deployments update NAME` to commit — **`--preview` is how you verify that a complex template's resource dependencies resolve correctly before actually committing changes to the project.**
- `gcloud deployment-manager resources list | describe`

Terraform: `terraform init` (download providers) → `terraform plan` (preview the diff, no changes made) → `terraform apply` (execute) → `terraform destroy` (tear down). `terraform fmt`/`validate` are the lint/check steps.

## Other interfaces worth recognizing

- **Cloud Shell** — free browser terminal with the SDK, `kubectl`, Terraform, Docker, and an editor pre-installed, plus 5 GB of persistent home directory. The answer to "run a one-off `gcloud` command with nothing installed locally."
- **Google Cloud Marketplace** — pre-packaged, deployable third-party and open-source solutions (Jenkins, WordPress, GitLab, database images). When a question asks for the **fewest steps to stand up a well-known off-the-shelf server**, Marketplace beats building a VM and installing by hand.
- **Console-generated code** — most console creation flows expose an "equivalent command line / REST / Terraform" link, which is a legitimate shortcut for capturing infrastructure as code.

## Exam-relevant takeaways

- `gcloud config configurations describe NAME` inspects a non-active configuration in one step; `activate` is only needed when you actually want to *run* commands against it.
- `gcloud compute ssh` and the console SSH button both auto-generate and inject a key — "no existing SSH keys" never rules them out. RDP (port 3389) is the Windows equivalent, not SSH on 22.
- `gcloud iam roles copy` replicates a custom role into another project in a single command — the fewest-steps answer for "give the new prod project the same roles as dev."
- `gcloud app deploy` promotes to 100% traffic by default; `--no-promote` plus `gcloud app services set-traffic` is how you do a percentage-based canary.
- `gcloud container clusters get-credentials` is the mandatory step between creating a cluster and using `kubectl`; `kubectl config use-context` switches between clusters afterwards.
- `bq query --dry_run` estimates bytes scanned without running the query — the correct pre-flight cost check under on-demand pricing.
- `gcloud deployment-manager deployments update --config` updates an existing deployment in place; `--preview` verifies dependency resolution before committing.
- Terraform's verb sequence is `init` → `plan` → `apply` (→ `destroy`); `plan` is specifically the "show me what would change" step.
- Marketplace is the fewest-steps path for standard third-party software; Cloud Shell is the fewest-steps path for running CLI commands with no local install.

See also: [[07-GCP-Interfaces]], [[21-Infrastructure-as-Code]], [[18-GKE-Fundamentals]]
