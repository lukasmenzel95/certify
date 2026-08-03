---
tags:
  - gcp-ace
  - tooling
video-timestamp: "02:57:35 - 03:00:30"
related:
  - "[[01-Course-and-Exam-Overview]]"
---

# Chapter 7 — Ways to Interact with GCP

Quick concept inventory — low depth needed, but distinguish these clearly:

- **Google Cloud Console**: the web-based unified UI. Primary way most people interact with GCP; alternative to CLI tools. Lets you browse all services via the "hamburger" menu, search, and switch between projects.
- **Cloud SDK**: a software development kit — a bundle of dev tools installable as a package, offered across languages (Java, Python, Node.js, Ruby, Go, .NET, PHP) so you can programmatically create/modify/delete/interact with GCP resources from your own code.
- **Cloud CLI (`gcloud`)**: command-line interface — text-based commands run in a terminal/shell, e.g. `gcloud compute ssh <instance>`.
- **Cloud Shell**: a free, ready-to-use online environment with both a terminal (bash) and a browser-based VS Code-style editor — no local install needed. Handy for quick `gcloud`/scripting work directly from the console.

Exam-relevant takeaway: know these are different tools serving different interaction styles (GUI vs. programmatic SDK vs. CLI vs. hosted dev environment) — likely to show up as a "which tool would you use for X" scenario question.
## `gcloud` configurations, Cloud Shell and Marketplace

Three practical details that show up as "fewest steps" questions:

- **Named `gcloud` configurations** let one machine hold several account/project/region combinations. `gcloud config configurations create|list|activate|describe` manage them; **`describe` reads a configuration that isn't currently active without switching to it**, which is the minimal-step answer for "inspect settings tied to a non-active configuration." Full command coverage lives in [[31-gcloud-CLI-and-Command-Reference]].
- **Cloud Shell** ships with the SDK, `kubectl`, Terraform, Docker, Python/Go/Java toolchains and a browser IDE, plus 5 GB of persistent home storage — the answer to "run a `gcloud` command when you can't install anything locally."
- **Google Cloud Marketplace** offers pre-built, one-click deployable solutions (Jenkins, GitLab, WordPress, database appliances). When the requirement is *fewest steps to stand up a well-known third-party server*, Marketplace beats provisioning a VM and installing the software by hand.

Also note that the console surfaces an **equivalent command line / REST / Terraform** view for most creation flows, so a manually configured resource can be captured as code without rewriting it.


See also: [[08-App-Engine]]
