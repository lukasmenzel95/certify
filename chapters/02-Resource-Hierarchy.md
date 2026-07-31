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

See also: [[03-IAM-Fundamentals]], [[cheatsheet-resource-hierarchy]]
