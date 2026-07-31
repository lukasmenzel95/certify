---
tags:
  - gcp-ace
  - cloud-identity
  - iam
  - sso
video-timestamp: "11:22:50 - 11:29:34"
related:
  - "[[03-IAM-Fundamentals]]"
  - "[[23-Cloud-Storage]]"
  - "[[cheatsheet-iam-roles]]"
sources:
  - "https://cloud.google.com/iap/docs/external-identities"
  - "https://cloud.google.com/identity-platform/docs"
  - "https://support.google.com/a/answer/10616183"
  - "https://cloud.google.com/blog/topics/developers-practitioners/cloud-iam-google-cloud"
  - "https://cloud.google.com/blog/topics/developers-practitioners/identity-access-management-authentication-cloud-identity"
---

# Chapter 25 — Cloud Identity & IAM Operational Details

## Cloud Identity (Identity-as-a-Service)

- Google's IDaaS offering for centrally managing users and groups: user lifecycle management, account security, single sign-on (SSO), a cloud directory, device management, reporting/analytics, and app management — accessible via APIs.
- Can **federate** identities across Google Cloud, Active Directory, Azure AD, and other directory services, letting you manage access/compliance across all domain users centrally.
- Key distinction from a full Google Workspace account: Cloud Identity lets you grant someone access to **just Google Cloud** without giving them a full Workspace (Gmail/Docs/etc.) account — relevant when you want cloud-resource access for a user without provisioning a full productivity suite seat.
- Free tier caps out at **50 users**; beyond that you need Cloud Identity Premium (or a justified free-tier limit increase). Onboarding requires **verifying domain ownership** (typically a DNS TXT record) before Google Cloud creates your organization.
- **Google Cloud Directory Sync (GCDS)** is a Cloud Identity sub-service worth remembering by name — it syncs an existing directory (e.g. on-prem AD) into Cloud Identity.

### Free vs. Premium tiers (high-level shape, not exhaustive)

- **Device management**: Free covers basic mobile device management (inventory, passcode enforcement, remote wipe, Android/iOS support); Premium adds advanced MDM, security policies, application/network management, auditing, and company-owned device rules.
- **Directory**: Free covers basic directory management, unlimited orgs/groups, GCDS, admin SDK API, Secure LDAP; Premium adds unlimited-user lifecycle management.
- **SSO**: Free supports SSO with Google as the identity provider (pre-integrated or custom SAML apps) or with a third-party IdP and Google as the service provider; Premium adds automated user provisioning.
- **Security**: Free includes self-service password recovery and two-step verification (security keys, Google prompt, authenticator app, backup codes); Premium adds enforced security-key requirements, password-strength alerts, and session management.
- **Reporting**: Free gives admin/login/audit logs and account activity reports; Premium adds device audit logs, auto-export of audit logs to BigQuery, and a 99.9% SLA.
- Course guidance: you don't need to memorize every feature row for the exam — the one specific fact worth retaining is that **Google Cloud Directory Sync is a Cloud Identity sub-service**.

### Two-step verification

- Requires something the user **knows** (password) plus something they **have** (security key, Google prompt, authenticator app, or backup code).
- Cloud Identity can enforce two-step verification and password policies org-wide automatically, alongside self-service password recovery.
- Not all factors are equal: SMS/OTP/backup codes are still phishable; **FIDO U2F security keys** (e.g. Titan Security Key) are phishing-resistant since the cryptographic check is tied to the actual site being accessed — Google recommends them, and treats them as effectively mandatory for admin accounts.

## Common `gcloud` IAM CLI commands

Custom role management is done via `gcloud iam roles`:

- `gcloud iam roles copy` — copy a role from a source to a destination (e.g. cloning a predefined role into a custom one as a starting point).
- `gcloud iam roles update` — update an existing custom role (typically by supplying a JSON file describing the new structure).
- `gcloud iam roles create` — create a new custom role.
- `gcloud iam roles list` — list roles (scoped to a project or org).
- `gcloud iam roles delete` — delete a custom role.

Ties back to the custom-roles material in [[03-IAM-Fundamentals]] — this is the CLI-driven equivalent of the console custom-role workflow.

## IAM vs. ACLs — direct comparison

| Dimension | IAM | ACLs |
|---|---|---|
| Granularity | Project-level and bucket-level | Object-level |
| Ease of management | Centralized, easier to manage | Decentralized, gets complex at scale |
| Recommendation | Recommended for most use cases | Legacy support only — not recommended |
| Permission model | Role-based: basic, predefined, custom | Entry-based: permission + scope pairs |
| Inheritance | Inherited hierarchically (org → folder → project → resource) | No inheritance |

- The clear takeaway repeated throughout the course: **default to IAM**; ACLs mainly show up when working with older/legacy projects or for the narrow case of scoping public access to specific objects (see [[23-Cloud-Storage]] — IAM conditions can't restrict `allUsers`/`allAuthenticatedUsers`, which is one of the few remaining legitimate reasons to reach for an ACL).

## Google Cloud Directory Sync — syncing an existing directory into Cloud Identity

GCDS is the one-way bridge that keeps Cloud Identity/Google Workspace accounts in sync with an existing on-premises directory such as Active Directory or an LDAP server. It runs as a utility (installable on Windows Server, Linux, or a Compute Engine VM) that periodically reads users, groups, and aliases from the source directory and pushes matching changes into Cloud Identity.

- **Directionality matters for the exam**: the source directory (e.g. Active Directory) is treated as the **authoritative source of identity** — GCDS is a one-way sync from on-prem AD into Cloud Identity, not the reverse. A user suspended or deleted in AD gets suspended/disabled in Cloud Identity on the next sync; changes made directly in Cloud Identity are not pushed back to AD.
- This lets an organization keep its existing AD-based identity workflows and simply extend them to cover Google Cloud/Workspace access, rather than standing up a parallel identity system.
- Communicates over standard HTTPS (port 443) and can reach Cloud Identity over a private network path via a Serverless VPC Access connector when run from an on-prem network with a VPN/Interconnect link into Google Cloud.
- Confirms the point already made above: **GCDS is a Cloud Identity sub-service**, not a separate product — worth recognizing purely by name for the exam.

## External identities — authenticating non-Google users through IAP

By default, Cloud IAP authenticates users as Google identities via IAM. **External identities**, built on **Identity Platform**, let IAP instead authenticate users through non-Google identity providers — email/password, OAuth providers (Facebook, GitHub, Microsoft, etc.), or phone number — useful when an application already has its own user base and migrating everyone to Google accounts isn't practical.

- Because IAM can't be used to manage access control for externally authenticated users, IAP instead issues a JSON Web Token carrying the identity claims from the Identity Platform ID token, and the application itself is responsible for authorizing access based on those claims.
- **Multi-tenancy**: Identity Platform supports splitting external users into isolated **tenants** — useful for B2B scenarios where one company's service is resold to multiple downstream companies, each of which may want its own identity provider and isolated user population. By default, tokens are valid at the project level, which risks a user authenticating against one IAP-protected resource and reusing the token elsewhere in the same project; assigning each protected resource its own tenant scopes tokens to that resource specifically, closing this gap. A single resource can also be configured with multiple tenants, letting users choose (or be routed to) the right tenant at sign-in.
- Only relevant when isolation between distinct user populations is actually required — a single app that just needs "some login, any provider" doesn't need multi-tenancy configured at all.

## Exam-relevant takeaways

- Cloud Identity = IDaaS; lets you grant Google Cloud access without a full Workspace seat — a likely scenario-question distinction ("give a contractor cloud access only").
- Google Cloud Directory Sync = a named Cloud Identity sub-service — worth recognizing by name alone.
- Two-step verification = knowledge factor + possession factor; Cloud Identity can enforce this org-wide.
- Know the IAM vs. ACL comparison table cold — granularity, inheritance, and "IAM is recommended, ACLs are legacy" are all fair game.
- `gcloud iam roles {create,update,copy,list,delete}` is the custom-role CLI surface — connects directly to the custom-roles content in [[03-IAM-Fundamentals]].
- GCDS syncs **one-way**, from an on-prem directory (authoritative) into Cloud Identity — not the reverse. A likely distractor pairing.
- External identities (via Identity Platform) let IAP authenticate non-Google users; access control then relies on the app inspecting IAP's JWT claims, since IAM itself doesn't govern non-Google identities. Multi-tenancy isolates distinct user populations and scopes tokens per resource — only needed when that isolation is actually required.
- Cloud Identity free tier = 50 users max, needs domain verification to set up; U2F security keys beat SMS/OTP for phishing resistance and are treated as mandatory for admins.

See also: [[03-IAM-Fundamentals]], [[23-Cloud-Storage]]
