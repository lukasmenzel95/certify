---
tags:
  - gcp-ace
  - iam
  - service-accounts
  - security
video-timestamp: "02:39:00 - 02:45:00"
related:
  - "[[03-IAM-Fundamentals]]"
  - "[[cheatsheet-iam-roles]]"
---

# Chapter 5 — Service Accounts Deep Dive

## What they're for

Service accounts let apps/VMs authenticate to GCP APIs **without a human in the loop**. Each has a unique email-like identifier and its own IAM identity/permissions. Rough AWS analogy: closest equivalent is an IAM role attached to an EC2 instance (implicit credential passing), though GCP treats it as a distinct principal type rather than "just a role."

## Three types of service accounts

1. **User-managed**: created manually by you for custom apps/workloads. You control naming and permissions. Identifier ends in `...iam.gserviceaccount.com` (may also see `developer.gserviceaccount.com` variants depending on context).
2. **Google-managed**: auto-created by Google for its own services. Some are visible, others hidden for backend tasks. Naming often includes "service agent" or "service account," sometimes prefixed `system.`.
3. **Default service accounts**: auto-created when you enable certain services (Compute Engine, App Engine). **Automatically granted project-wide Editor role unless you change it** — a notable security gotcha worth remembering (over-permissive by default). App Engine's default SA name typically includes `appspot`.

## Keys: Google-managed vs. user-managed

- **Google-managed keys**: fully handled by Google — automatic rotation, private key never exposed/accessible to you, used via IAM API for signing operations.
- **User-managed keys**: you generate them (JSON or P12 format), you own rotation and security. Public key stored by Google; **private key is not retrievable if lost** — if lost, the service account effectively stops functioning for anything relying on that key. Best practice: store rotation duties seriously, since Google can't recover a lost private key for you.
- (Google notes it stores certain key material in **Cloud KMS** for enhanced security.)

## Permissions & impersonation

- Service accounts get IAM policies just like any other resource — roles bound to them control who can *use* the service account.
- **Service Account User role**: grants the ability to act as / use a given service account (at project or SA level).
- **Impersonation**: a user or another service can "become" a service account temporarily to perform actions on its behalf — avoids distributing long-lived keys. Conceptually parallel to AWS STS `AssumeRole`.
- **Attachment vs. impersonation** are the two usage patterns:
  - *Attached to a resource*: the SA is bound directly to a resource (e.g. a VM), and that resource acts with the SA's permissions.
  - *Impersonation*: a separate identity temporarily assumes the SA's permissions without needing its keys.

## Default service account naming & inspection commands

Default service accounts follow predictable naming patterns worth recognizing on sight: Compute Engine's default SA is `PROJECT_NUMBER-compute@developer.gserviceaccount.com`, while App Engine's default SA is `PROJECT_ID@appspot.gserviceaccount.com`. Both are automatically granted the project-wide Editor role, which is why production workloads are steered toward creating narrower custom service accounts instead of relying on the default one.

Two CLI commands cover most day-to-day service-account inspection: `gcloud iam service-accounts list` shows just the user-managed service accounts in a project (display name, email, whether disabled), while `gcloud projects get-iam-policy PROJECT_ID` dumps the full project IAM policy — every principal with a role binding, including user accounts, user-managed service accounts, and any Google-managed service accounts that happen to have an explicit role assigned.

## Access scopes (legacy — know it exists, don't rely on it)

Older mechanism for granting a VM's attached service account specific API access (options like "allow default access," "allow full access to all Cloud APIs," "set access for each API"). Current best practice is custom service accounts + IAM roles instead — access scopes are largely a legacy pattern now.

## Best practices (exam-relevant)

- Grant only the **minimum permissions** needed per service account (least privilege, again).
- Create a **separate service account per service/workload** rather than reusing one broadly-scoped SA everywhere.
- Regularly audit service accounts and keys (e.g. via Log Viewer); **delete unused external keys**.
- Prefer the IAM Service Account API for key rotation over manual handling.
- Remember: **service accounts are created at the project level, not the org level** (see [[03-IAM-Fundamentals]]).

See also: [[03-IAM-Fundamentals]], [[06-Billing]]
