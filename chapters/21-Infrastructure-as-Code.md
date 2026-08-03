---
tags:
  - gcp-ace
  - iac
  - terraform
  - deployment-manager
  - config-connector
video-timestamp: "08:26:00 - 08:36:16"
related:
  - "[[20-VPC-Networking]]"
  - "[[18-GKE-Fundamentals]]"
  - "[[07-GCP-Interfaces]]"
---

# Chapter 21 — Infrastructure as Code on GCP

## What IaC is

Managing and provisioning cloud resources through machine-readable definition files (YAML/JSON, or HCL for Terraform) rather than manual console configuration. Valuable for governance: definitions become an exact, versionable record of what infrastructure should exist.

## Cloud Deployment Manager (Google's native IaC)

- Google's own IaC service — write resource definitions as **YAML files**, deploy via the `gcloud` CLI (no console upload flow).
- **Reached end of support** (per the course, effective end of that year) — Google's official guidance is to **migrate to Infrastructure Manager** as the replacement deployment technology.
- In practice, searching Google's own template/example repositories now surfaces mostly **Terraform**, not Deployment Manager — Google has been de-emphasizing its own IaC tool in favor of Terraform as the de facto standard.

## Terraform (the practical default)

- Open-source, **cloud-agnostic** IaC tool using **declarative** configuration files (`.tf`), written in **HCL** (HashiCorp Configuration Language).
- Notable features: reusable/installable modules, a `plan` step that previews changes before applying, dependency graphing, state management, and a registry with 1,000+ providers (in practice, only a handful are relevant to any one user).
- Positioned in the course as **the** way to deploy GCP infrastructure as code — the GCP console itself will often generate equivalent Terraform snippets for resources you configure manually, and most publicly-shared examples online are Terraform rather than Deployment Manager.
- Caveat from hands-on attempts: publicly listed "blueprint" modules (e.g. under Cloud Foundation Toolkit) sometimes lag behind the current Terraform Google provider version, causing friction when trying to use them directly — worth verifying provider version compatibility before adopting a pre-built module.

## Cloud Foundation Toolkit (CFT)

- A curated set of infrastructure templates and best practices (primarily Terraform modules, with some older Deployment Manager templates) to help deploy and manage GCP resources consistently.
- Bundles in security, networking, and cost-optimization best practices; templates are adaptable to org-specific needs and support standard Git-based collaboration/version control.
- Templates typically live as GitHub-hosted Terraform **modules** following the standard module pattern (usage docs, input variables, etc.).

## Config Connector

- An open-source **Kubernetes add-on** that lets you manage GCP resources (e.g. BigQuery, Pub/Sub, Cloud Storage) **using Kubernetes-native APIs and YAML manifests**, applied the same way as any other Kubernetes config.
- Brings Kubernetes-native benefits to GCP resource management: RBAC for access control, Kubernetes events for visibility into resource changes, a single source of truth for configuration/state, and eventual consistency for loosely-coupled dependencies.
- Sensitive data (credentials, etc.) can be stored using standard Kubernetes **Secrets**.
- Relevant mainly if your organization is already Kubernetes-centric and wants one consistent manifest-driven workflow spanning both cluster and cloud-resource management.

## Command reference for both tools

Even though Deployment Manager is legacy, its command surface is still heavily represented in question banks — and the distinctions between subcommands are exactly what's being tested.

**Cloud Deployment Manager** (YAML configuration, `gcloud`-only, no console upload):

| Command | Purpose |
|---|---|
| `gcloud deployment-manager deployments create NAME --config config.yaml` | Create a new deployment from a config |
| `gcloud deployment-manager deployments update NAME --config config.yaml` | **Apply an updated configuration to an existing deployment**, in place and without recreating unchanged resources — the answer for "roll out config changes to production with no service interruption" |
| `... create/update NAME --config config.yaml --preview` | Stage the change without committing it, so you can inspect how interdependent resources would be created/updated. Commit with a follow-up `update NAME` (no config), or discard with `delete`. **This is the fastest way to confirm a complex template's dependencies resolve before touching the project.** |
| `gcloud deployment-manager resources list \| describe` | Inspect the resources belonging to a deployment |
| `gcloud deployment-manager deployments delete NAME` | Tear the deployment down |

A deployment groups related resources so they are created, updated, and deleted **as a single unit** — that "manage related resources together as one deployment" framing also describes how **Cloud Foundation Toolkit** templates are meant to be used.

**Terraform** verb sequence, which questions test by name:

| Command | Purpose |
|---|---|
| `terraform init` | Download providers/modules, initialise the working directory and backend |
| `terraform plan` | **Preview exactly what will change** — no resources are touched |
| `terraform apply` | Execute the plan |
| `terraform destroy` | Tear everything in the state down |
| `terraform fmt` / `validate` | Format and syntax/consistency check |

For multi-environment provisioning (dev/QA/UAT/prod on a release cadence), the recommended shape is **reusable Terraform modules plus per-environment variable files** (`.tfvars`) and separate state per environment — one template, parameterised, rather than four hand-maintained copies. Google's published **blueprint modules** are the starting point, and remote state in a Cloud Storage bucket with state locking is the standard team setup.

## Exam-relevant takeaways

- Deployment Manager is Google's legacy native IaC tool and is **being retired in favor of Infrastructure Manager** — don't expect it to be the "correct answer" going forward; Terraform is the practical default across the ecosystem.
- Terraform = cloud-agnostic, declarative, HCL-based, uses `plan`/`apply` workflow — know this vocabulary.
- Cloud Foundation Toolkit = curated best-practice templates (mostly Terraform now), not a tool in itself.
- Config Connector = manage GCP resources via Kubernetes manifests/RBAC — a niche but exam-mentionable option for Kubernetes-native shops.

- `gcloud deployment-manager deployments update --config` applies changes to an existing deployment in place; adding `--preview` verifies that interdependent resources resolve before anything is committed.
- Terraform's sequence is `init` → `plan` (preview only) → `apply` → `destroy`; multi-environment provisioning means reusable modules plus per-environment `.tfvars`, not copies of the config.
- A Deployment Manager deployment (and a Cloud Foundation Toolkit template) manages a set of related resources **as a single unit**.

See also: [[20-VPC-Networking]], [[18-GKE-Fundamentals]], [[07-GCP-Interfaces]]
