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

See also: [[08-App-Engine]]
