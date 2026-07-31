---
tags:
  - gcp-ace
  - compute-engine
  - vm-manager
  - patching
  - configuration-management
video-timestamp: "06:42:24 - 07:01:00"
related:
  - "[[14-Compute-Engine-VM-Config]]"
  - "[[16-Load-Balancing]]"
---

# Chapter 17 — VM Manager

Suite of tools for managing OS updates and compliance across Compute Engine VMs (Windows and Linux) — conceptually similar to AWS Systems Manager, but described in the course as noticeably simpler to set up.

## Three components

1. **Patch**: run patch jobs against selected instances (e.g. `apt-get update`-style updates on Debian), with options to include/exclude specific updates, choose rollout pattern (e.g. one zone at a time), and run pre/post scripts. The agent decides whether a reboot is actually required after patching.
2. **OS inventory**: reports what's installed on your VMs.
3. **OS policies**: declarative configuration management — define a policy (e.g. "ensure Apache is installed and running") in YAML, targeted at VMs matching an OS filter (distro/version, zone/wave range), and VM Manager continuously enforces it.

## Enabling it

- Two enablement modes: **automatic project-wide**, or **manual per-VM**.
- Requires the **OS Config agent** on each VM — pre-installed on standard GCP base images (observed working out-of-the-box on Debian in the walkthrough), so often no manual install needed.
- Existing VMs created **before** VM Manager was enabled project-wide may be missing the `enable-osconfig` metadata tag and therefore won't be tracked — you may need to manually tag pre-existing instances to bring them under management.
- Terraform can also be used to roll VM Manager configuration out across multiple projects in an organization.

## Practical timing note

- OS policy **compliance checks run on an interval of roughly 60 minutes** (an hour) between enforcement cycles — don't expect near-real-time confirmation that a policy has been applied; budget for that delay when validating configuration changes.

## Exam-relevant takeaways

- VM Manager = Patch + OS Inventory + OS Policies, bundled under Compute Engine.
- Enable at the project level or per-VM; requires the OS Config agent (usually pre-installed on standard images).
- OS Policies are the configuration-management/enforcement layer; Patch is specifically for OS updates — know these are two distinct mechanisms within the same suite.

See also: [[14-Compute-Engine-VM-Config]], [[18-GKE-Fundamentals]]
