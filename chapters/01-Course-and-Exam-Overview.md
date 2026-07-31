---
tags:
  - gcp-ace
  - meta
  - exam-info
video-timestamp: "00:00:00 - 00:11:59"
related:
  - "[[02-Resource-Hierarchy]]"
  - "[[00-Executive-Summary]]"
---

# Chapter 1 — Course & Exam Overview

Source: Andrew Brown / ExamPro free GCP Associate Cloud Engineer (ACE) course.

## What the ACE certification is

- Concept-based exam (tests understanding, not hands-on lab execution the way some other providers do).
- Core knowledge areas: the "four core services" — **s**torage, **t**hings/compute, **a**pplications/networking type breakdown (the video specifically calls out storage, database, compute, networking as the four pillars), plus a strong emphasis on **cloud-native workloads** (Kubernetes/GKE), since Kubernetes originated at Google.
- Also covers: automation, configuration management, patching, security basics, governance, identity, observability. Security coverage is intentionally light — Google has dedicated security certifications for depth.
- No official "course code," but commonly nicknamed **GCPA** or **GCP ACE**.
- Considered a prerequisite / foundation for the Professional Cloud Architect and other Pro-level certs — roughly 80% content overlap with the Pro exam. Recommended you don't skip it even though some candidates jump straight to Pro.
- Recommended prerequisite: **Cloud Digital Leader (CDL)** — this ACE course assumes CDL-level knowledge and does not re-teach governance/billing basics already covered there.

## Exam logistics

| Detail | Value |
|---|---|
| Passing score | ~70% (informal; aim higher since exact cutoff can vary with question scaling) |
| Number of questions | 50–60 |
| Format | Multiple choice, multiple answer |
| Duration | 120 minutes (allow 150 min seat time for check-in, NDA, feedback) |
| Delivery | In-person or online proctored via **Criterion / Web Assessor** (not Pearson VUE) |
| Validity | 3 years before recertification (separate, narrower recert exam exists) |
| No penalty for wrong answers | Guess if unsure |

Study time estimate: ~30–40 hrs for beginners, ~12–15 hrs if experienced with GCP or another cloud. Suggested cadence: 1–2 hrs/day for ~14 days.

## Exam guide domains (official weighting)

1. **Setting up a cloud solution environment** (~23%) — projects, folders, org policies, billing, IAM roles, Cloud Identity, enabling APIs.
2. **Planning & implementing a cloud solution** — core compute/storage/network services: Compute Engine, GKE, Cloud Run, Cloud Functions, storage options, autoscaling, OS Login, VM Manager.
3. **Ensuring successful operation of a cloud solution** — heavy Kubernetes/container content lives here.
4. **Managing storage & data solutions** — overlaps significantly with domain 2.
5. **Managing/configuring networking** — overlaps significantly with domain 2 as well.
6. **Configuring access and security** — IAM policies and roles; kept intentionally basic.

Instructor's note: Google's own documentation is described as incomplete/out of date in places — hands-on practice in the console is emphasized over relying purely on docs or LLMs (Gemini specifically called out as unreliable for figuring out obscure config, e.g. org policy CEL conditions).

## Key takeaways for exam prep

- Practice exams are considered essential to passing — GCP questions are scenario-heavy.
- Do the hands-on labs yourself; the console UI has quirks (propagation delays, confusing nested menus) worth experiencing firsthand.
- GCP does not require certifications for hiring into Google itself, but internally pushes employees toward the Pro cert after hire.

See also: [[02-Resource-Hierarchy]] for the first domain's content.
