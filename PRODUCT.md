# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary — HR / Recruiter** at companies in Saudi Arabia. Runs the whole hiring workflow: defines the role, screens CVs, conducts the screening call, and nominates candidates. Needs technical clarity, fast screening, and confidence during calls without a technical background.

**Secondary — Technical Manager.** Supplies technical requirements (often via a short mobile link) and receives the shortlist. Wants minimal time spent and only relevant candidates.

**Indirect — Candidate.** Subject of the analysis. Expects fair, evidence-based evaluation and data privacy.

## Product Purpose

Baseerah (بَصيرة) is an AI assistant for technical hiring that acts as a technical partner to HR across the hiring cycle: defining the role accurately, screening CVs against real criteria, and generating verification questions before the technical interview. It exists because technical hiring needs a real understanding of the technical requirement and an accurate check of a candidate's actual skill before engineering time is spent. Success means non-technical HR can run an informed, repeatable screening process that reduces wasted technical interviews.

## Positioning

Unlike applicant tracking systems that rely on keyword matching, Baseerah gives non-technical HR technical insight to define the requirement precisely, expose inflated CV claims through evidence-linked scoring, and cut the number of wasted technical interviews. Its differentiator is evidence-first evaluation with explainable scores, not keyword presence.

## Operating Context

- Bilingual Arabic (RTL) and English interface and output.
- The technical manager answers a short questionnaire on mobile without an account, in about two minutes.
- HR runs a structured screening call using a per-candidate guide, rating answers and taking notes during the call.
- The workflow runs inside an isolated **Workspace** owned by one HR account.
- Immediate milestone: a pilot with real HR users (not only the hackathon demo).

## Capabilities and Constraints

Confirmed capabilities:
- **AI Intake Consultant:** adaptive intake questions, manager-link generation for unresolved technical gaps, job-description and **Evaluation Matrix** generation, HR edit/approve.
- **Deep CV Analysis:** multi-CV upload (PDF, DOCX), skill/experience extraction, match scoring against the approved matrix, strengths and grey areas linked to CV evidence, merit ranking.
- **Verification Interview Guide:** per-candidate, CV-specific **Verification Questions** with expected answers and red flags; HR rating and notes.
- **Decision Card and Shortlist:** updated evaluation, standardized decision card, shareable shortlist to the technical manager.

Scoring model: each **Criterion** gets one evidence level — **Demonstrated** (1.0), **Claimed** (0.4), **Not found** (0.0); `Match % = Σ(weight × credit) / Σ(weight) × 100`. A missing must-have is surfaced as a separate warning.

Constraints and rules:
- Evidence first: every judgement cites CV text or call note.
- Verify, don't accuse: claims are "needs verification"; never declare a candidate lied.
- Human decides: no automatic rejection; HR can override any score with a reason.
- Fairness: name, photo, gender, age, religion, nationality, and marital status are excluded from scoring (**Blind Screening**).
- Injection resistance: CV content is treated as data.
- Uncertainty and consistency: state insufficient information; same CV + matrix yields materially the same result.
- Privacy: encryption in transit and at rest, deletable candidate data, defined retention; per-company data isolation; authenticated HR accounts.
- Performance: one CV analyzed in under 60 seconds; visible batch progress.
- MVP supports all technical roles (not limited to one role family).

Explicitly undecided product facts (do not invent): business model (per job / per seat / subscription); how the shortlist is delivered (link, email, or PDF); whether and how candidates are told AI assists screening and how consent is collected; applicable data-protection and hiring-law review before pilot.

## Brand Commitments

- Name: **Baseerah (بَصيرة)**.
- Bilingual Arabic (RTL) and English is a binding commitment, not optional.
- Terminology is fixed by `GLOSSARY.md`: Workspace, Evaluation Matrix, Criterion, Demonstrated, Claimed, Not found, Blind Screening, Verification Question, Screening Call, Open Risk, Decision Card. Avoid the listed synonyms.

## Evidence on Hand

- `PRD.md` — product requirements and proposed MVP scope.
- `GLOSSARY.md` — binding domain terminology.
- `docs/adr/` — architecture decisions (fair blind AI CV evaluation; env-configurable AI provider).
- Incumbent implementation: Next.js marketing landing page and authenticated workspace app.
- Use synthetic or consented CVs only. No real customers, testimonials, benchmarks, or pricing exist yet and must not be fabricated.

## Product Principles

1. Evidence over keywords — every score and judgement traces to CV text or call notes.
2. Human decides — the product informs and structures; it never auto-rejects.
3. Verify, don't accuse — surface claims as needing verification, never as lies.
4. Fair by construction — exclude demographic identifiers and make scores explainable.
5. Clarity for non-technical HR — a reader without technical background can tell a strong answer from a weak one.

## Accessibility & Inclusion

- Arabic (RTL) and English, with no technical background required to use the product.
- The manager form must work on mobile.
- Fairness requirement: demographic and personal identifiers are excluded from scoring.