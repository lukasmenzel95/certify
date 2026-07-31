---
tags:
  - gcp-ace
  - iam
  - security
video-timestamp: "00:42:00 - 01:22:00"
related:
  - "[[02-Resource-Hierarchy]]"
  - "[[cheatsheet-iam-roles]]"
  - "[[04-APIs-and-Quotas]]"
---

# Chapter 3 — Cloud IAM Fundamentals

## Principle of least privilege

Security practice: grant **principals** (users, programs, processes) only the minimum permissions they need. GCP's console will actually surface "security insight" warnings when an account (e.g., a personal Owner account) is over-permissioned. Practical tip called out in the course: for learning/playground accounts it's normal to run as Owner, but production setups should split an "ownership" account from day-to-day locked-down accounts.

Console role names are shorthand — the real programmatic name is different, e.g. the console shows "Organization Role Admin" but the underlying role ID is `roles/iam.organizationRoleAdmin`. You generally need `gcloud` (not the console) to see these exact programmatic IDs.

## The three core IAM concepts

1. **Principal** — who/what is requesting access. Types include:
   - Google accounts (individual users, identified by email; prefixed `user:` internally)
   - Service accounts (identity for a Google service/workload instead of a person; prefixed with the service account's own email, ending `...gserviceaccount.com`)
   - Google Groups
   - Google Workspace accounts / Cloud Identity domains
   - `allAuthenticatedUsers` (any authenticated Google identity) and `allUsers` (literally anyone, unauthenticated) — mainly relevant for public-facing resources like a public Cloud Storage bucket or public Cloud Run service
   - Workforce identity pools, workload identity pools, GKE pod identities, resource manager principal sets (advanced/federated identity scenarios)

   Key distinction: **Google accounts are added at the org level; service accounts are created at the project level** — not the org level.

   Service accounts can optionally have **keys** generated (JSON or P12 format) so external applications can authenticate as them — but for GCP-native compute (Compute Engine, Vertex AI, etc.) you typically attach a service account to the resource directly and never generate a key at all.

2. **Role** — a named bundle of permissions. Permissions are never assigned directly to a principal; only via a role.
   - **Basic roles** (legacy): `Owner` (full control), `Editor` (read/write), `Viewer` (read-only). Still widely used in practice despite Google recommending against them (Owner/Viewer especially persist; Editor less so).
   - **Predefined roles**: fine-grained, Google-curated, scoped to a specific service/job function (e.g., Compute Admin, Storage Object Viewer). GCP's predefined roles are noted as more granular than AWS's or Azure's equivalents.
   - **Custom roles**: you assemble the exact permission set you want. Unlike Azure (where custom roles carry an extra cost), GCP custom roles are free.
   - Roles also carry a cosmetic **launch stage** metadata tag (alpha/beta/GA/disabled) — doesn't affect function, just labels maturity; default to "generally available."

3. **Permission** — the actual allowed action on a resource, mapping ~1:1 to REST API methods, following a `service.resource.verb` pattern (e.g., `storage.buckets.get`). CRUD-shaped: get/list/create/delete/update.

## IAM Policy — how it all binds together

An IAM policy is the binding of **principal + role + resource**, optionally scoped further with:

- **Conditions**: attribute-based access rules (time window, IP range, resource tag/name match) attached to a role binding, written as a logical expression. Access is only granted if the condition evaluates true. Functionally similar to AWS IAM conditions. Conditions can also reference **secure tags** (org-level key/value resources attached to org/folder/project nodes) to scope a role binding to just the nodes carrying that tag.
- The **`iam.allowedPolicyMemberDomains`** org policy constraint restricts which domains can even be added as IAM members in the first place — a guardrail against accidentally granting access to an outside Google account.
- **Metadata**: versioning/concurrency/audit info attached to the policy object itself —
  - **ETag**: standard concurrency-control tag (not GCP-specific), prevents race conditions when multiple actors update a policy simultaneously.
  - **Version**: schema version of the policy object, for compatibility across API updates.
- **Audit Config**: controls which permission types get logged, plus exemptions for specific identities. Three audit log types:
  - **Admin Activity log** — administrative actions (create/delete resources).
  - **Data Access log** — reads/writes of resource data.
  - **Policy Denied log** — captures access attempts that were blocked by policy.

## Exam-relevant takeaways

- Permissions → grouped into Roles → bound to Principals (never permission-to-principal directly).
- Google accounts live at org level; service accounts live at project level.
- Owner/Editor/Viewer = basic/legacy roles; avoid recommending them for production in exam scenario questions even though real-world usage is common.
- `allUsers` vs `allAuthenticatedUsers` is a classic exam distractor pair — `allUsers` = public internet, `allAuthenticatedUsers` = any signed-in Google identity, not just your org's.
- IAM conditions = attribute-based fine-grained access; separate concept from Org Policy constraints (Ch. 2) even though both use CEL-like expressions.
- Secure tags let a condition target "everything tagged X" instead of listing resources by name; `iam.allowedPolicyMemberDomains` blocks non-approved domains from ever being added as principals.

## Policy architecture, in practice

- A **Policy** = a collection of **statements** defining who has what access to a resource, plus enforcement.
- A **Binding** connects one or more members (principals) to a specific role.
- A **Policy statement** = role + members + (optional) condition. Representable as JSON (better for automated systems/tooling) or YAML (better for humans to read/write by hand) — same content either way.
- Retrieve a policy via `gcloud projects get-iam-policy`, or the folders/org equivalents under `gcloud resource-manager`.

**Hard limits worth memorizing for the exam:**

| Limit | Value |
|---|---|
| IAM policies per resource | Exactly 1 |
| Members per policy | Up to 1,500 (or 250 Google Groups) |
| Policy change propagation time | Up to 7 minutes |
| Conditional role bindings per policy | Up to 100 |
| Logical operators per conditional binding | Up to 12 |
| Bindings for the same role + same member | Max 20 |

**Condition types, concretely:**
- **Time-based**: e.g. grant access only while `request.time < timestamp(...)`, or restrict to an "off-hours" window (the course's example: access allowed only 8pm–6am, specified with timezone).
- **Resource-based**: e.g. `resource.name.startsWith(...)` to scope a binding to resources matching a name pattern.

**Condition limitations:**
- Only supported for specific services (not universal).
- **Basic/primitive roles (Owner/Editor/Viewer) cannot have conditions attached.**
- `allUsers` / `allAuthenticatedUsers` cannot be used as conditioned members.
- Same overall caps as above (100 conditional bindings/policy, 20 bindings per role+member pair).

## Custom roles via gcloud (hands-on notes)

- Console path: IAM & Admin → Roles → Create Custom Role, or attach directly from a principal's "Add Role" screen.
- CLI: `gcloud iam roles list` (very verbose — filter with `--filter="name:policyAdmin"` or similar substring match; the filter language supports `=`, `!=`, `:` for contains).
- Creating a custom role from the CLI needs either a role definition file (`gcloud iam roles create ROLE_ID --project=... --file=custom-role.yaml`, YAML with `title`/`description`/`stage`/`includedPermissions`) or inline permissions, and you must specify `--project` or `--organization` explicitly.
- Programmatic role IDs (e.g. `roles/iam.organizationRoleAdmin`) differ from the friendly console display names — use `gcloud` or the API to see the real ID.

See also: [[cheatsheet-iam-roles]], [[04-APIs-and-Quotas]]
