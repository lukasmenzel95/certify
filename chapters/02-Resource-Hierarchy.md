---
tags:
  - gcp-ace
  - governance
  - resource-hierarchy
video-timestamp: "00:11:59 - 00:42:00"
related:
  - "[[01-Course-and-Exam-Overview]]"
  - "[[03-IAM-Fundamentals]]"
  - "[[cheatsheet-resource-hierarchy]]"
---

# Chapter 2 — Resources, Projects & Resource Hierarchy

## Two kinds of "resource"

Google's docs use "resource" for two different things — worth keeping straight:

- **Service-level resources**: the actual things you launch (VMs, storage buckets, databases). When this course says "resource" unqualified, it means this.
- **Account-level resources** (a looser Google-ism): the containers used to *organize* service-level resources — organization, folders, projects.

## The hierarchy, top to bottom

```
Domain (Google Workspace / Cloud Identity)
  └── Organization (root node, 1:1 with a domain)
        └── Folder (optional, nestable)
              └── Project (namespace boundary)
                    └── Resources (VMs, buckets, etc.)
```

- **Domain**: your org's primary identity; tied to Google Workspace or Cloud Identity. One Workspace/Cloud Identity account = exactly one org.
- **Organization**: root node of the hierarchy; defines settings/permissions/policies inherited by everything under it. Exactly one domain per org.
- **Folder**: logical grouping of projects (or other folders). Useful for applying shared IAM policies at a mid-level. Folders can nest inside folders.
- **Project**: the actual namespace boundary.
  - Has a **name** (yours, changeable), a **project ID** (globally unique, **immutable once set** — choose carefully), and a **project number** (Google-assigned, used in APIs/CLI).
  - A resource can belong to only **one** project.
  - Resources across projects can't talk to each other directly unless you set up **Shared VPC** or **VPC network peering** (VM-networking specific).
  - Deleted project IDs can never be reused.
  - Billing is attached at the project level; multiple projects can share one billing account.
- **Labels**: key/value pairs for categorizing and cost-filtering resources — cheap, flexible alternative/complement to heavier folder structures.

> Compare to AWS/Azure: a GCP project behaves more like a full "account" boundary than an Azure resource group — e.g., enabling an API is per-project, not global the way some Azure feature toggles are.

## Three suggested hierarchy patterns (Google's recommendation, not mandatory)

1. **Environment-oriented**: one folder per environment (prod/staging/dev), workloads/projects underneath each. Simple, but awkward when services need to be shared across environments.
2. **Function-oriented**: one folder per business function (e.g., "apps," "infrastructure/IT"), environments nested inside each function folder. More flexible, more complex to manage.
3. **Granular/access-oriented**: folder per business unit → folder per business function within that → folder per environment. Maximum flexibility, maximum management overhead (roles, permissions, network topology all get more complex).

Instructor's practical opinion: start as simple as possible — a single project with labels — and only introduce folders when you have a concrete governance reason (e.g., isolating billing or IAM boundaries by team/environment). Projects **can** be moved between folders later, so the initial structure isn't a permanent lock-in.

## Organizational policies (a.k.a. "constraints")

Confusingly named: the service is "Organizational Policy," but the individual rules you create are called **constraints**, not "policies."

- **IAM answers "who has access"; org policies answer "what has access" / what's allowed to exist.** (E.g., "no VMs outside Canada regions," "no external IPs on VMs.")
- A constraint requires:
  - **Resource type** the constraint targets (e.g., a Compute Engine instance).
  - **Enforcement method**: on create, on update, or both.
  - **A condition**, written in **CEL (Common Expression Language)** — matches against the resource's JSON/API representation (e.g., `resource.zone`). CEL also shows up elsewhere in GCP, not just here.
  - **Action**: allow or deny.
- Two constraint types: **managed** (predefined by Google) and **custom** (you write the CEL yourself).
- **Policy source** — how a constraint's enforcement is evaluated relative to parents — has three modes:
  1. **Inherit parent policy** (default cascade from folder/org above, or Google's default if nothing set).
  2. **Google-managed default**.
  3. **Override parent policy** — replaces or merges with the parent's rules.
- A constraint isn't active until you also flip its **rule** to enforced under "manage policy" — a separate step from creating the constraint itself.
- Instructor's hands-on experience: org policies/constraints in the console are genuinely fiddly — propagation delays, unclear which UI screen actually toggles enforcement, and CEL syntax for matching resource attributes (e.g., matching a zone string) is poorly documented. Practical tip: test conditions against actual resource JSON via `gcloud`/API output rather than guessing syntax, and don't trust LLM-generated CEL for undocumented resource fields.
- Constraints can only be **deleted** at the organization level (not from a folder/project scope), which trips people up.

## Practical exam takeaways

- Know the hierarchy order cold: **Org → Folder → Project → Resource**.
- Know that project IDs are immutable and globally unique; project names are not.
- Know the IAM-vs-org-policy distinction (**who** vs **what**) — this is a classic ACE-style distractor pairing.
- Know that org policy constraints require both a constraint definition **and** an enforced rule to take effect.
## Project lifecycle — creating, moving, shutting down

- **Creating**: `gcloud projects create PROJECT_ID` (optionally `--folder=` or `--organization=`), then link a billing account before most APIs will work. Creating a separate project is the standard answer for "we need a clean production environment" — projects are the isolation boundary for IAM, quotas, billing attribution, and enabled APIs.
- **Separate projects per environment** (dev / staging / prod) is Google's recommended pattern, not separate folders alone: it gives independent quotas, independent API enablement (smaller attack surface), and clean cost attribution. Separate projects **per microservice** is the recommended way to enable only the APIs each service actually needs.
- **Shutting down**: the recommended way to decommission an idle project is to **shut it down** from IAM & Admin → Settings (or `gcloud projects delete PROJECT_ID`) as a Project Owner. This is a single action that stops all billing and schedules deletion. It is far fewer steps than deleting resources individually.
- **The 30-day recovery window**: a shut-down project enters a *pending deletion* state for ~30 days, during which an Owner can **restore** it (`gcloud projects undelete`). After that it's permanently deleted and **the project ID can never be reused**.
- **Liens** (`gcloud alpha resource-manager liens create`) block project deletion entirely until the lien is removed — Bucket Lock places one automatically (see [[28-Compute-Hardening-and-Specialized-Instances]]).
- **Moving projects**: projects can be moved between folders, and existing projects can be **migrated into a newly created organization** using Resource Manager (the "Project Mover" tooling). When a scenario asks for the *least effort* way to bring existing workloads under a new organization, migrating the existing projects beats recreating resources in new projects.

## Labels vs. tags vs. network tags — three different things

- **Labels**: free-form key/value pairs on resources, used for **cost attribution and filtering**. Labels flow through to the Cloud Billing export, which is what makes "attach labels for owner/purpose, then export billing to BigQuery" the standard cost-analysis answer (see [[06-Billing]]).
- **Tags (secure tags)**: org-level, access-controlled key/value resources attached to org/folder/project nodes, referenceable from **IAM Conditions** and **firewall policies**. Unlike labels, they're a governance primitive, not a billing one.
- **Network tags**: simple strings on a VM used as the target/source selector of a VPC firewall rule (see [[20-VPC-Networking]]). Unrelated to either of the above despite the name.


- Shutting down a project is the recommended one-step decommission; it enters a ~30-day pending-deletion window during which an Owner can restore it, after which the project ID is gone forever.
- Existing projects can be **migrated** into a newly created organization via Resource Manager — the least-effort answer for "set up a new org without disturbing existing workloads."
- Separate projects per environment (and per microservice) is the recommended isolation pattern: independent IAM, quotas, enabled APIs, and cost attribution.
- Labels (billing/filtering) vs. secure tags (IAM conditions & firewall policies) vs. network tags (firewall rule targets) are three distinct concepts that share confusingly similar names.

See also: [[03-IAM-Fundamentals]], [[cheatsheet-resource-hierarchy]]
