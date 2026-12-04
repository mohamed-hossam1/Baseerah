# Baseerah (بَصيرة): Product Requirements Document

| | |
|---|---|
| **Status** | Draft v0.1 |
| **Date** | 4 December 2026 |
| **Context** | Namkan (نمكن) AI Hackathon |
| **Source** | Day 1 idea, problem and solution summary |

> **Reading guide:** Content marked **[Proposed]** goes beyond the source summary and needs team approval. In sections 6 to 14, treat priorities, acceptance criteria, targets and technical details as proposed.

---

## 1. Overview

Baseerah is an AI assistant for technical hiring. It acts as a technical partner for HR across the hiring cycle: defining the role accurately, screening CVs, and generating verification questions before the technical interview.

**Core insight:** Technical hiring needs more than collecting CVs or reusing templates. It needs a real understanding of the technical requirement and an accurate check of the candidate's actual skill before engineering time is spent.

## 2. Problem

HR teams in tech companies and startups struggle each time a new technical role opens.

| Problem | Description | Impact |
|---|---|---|
| **HR and technical manager gap** | HR often lacks the technical background to ask the questions that pin down seniority and required tools. | Generic job posts that attract hundreds of unsuitable applicants. |
| **CV inflation** | AI writing tools make most CVs look polished and ideal. | HR cannot easily separate real experience from lists of technical terms with no practical use. |

## 3. Goals and Non-Goals

### Goals
1. Turn a vague hiring request into a precise job description and evaluation matrix.
2. Rank candidates against the real criteria of the role, with reasons.
3. Equip non-technical HR to run an informed screening call.
4. Reduce wasted technical interviews.
5. Replace ad hoc individual effort with a structured, repeatable process.

### Non-Goals for the MVP **[Proposed]**
- Replacing the technical interview or the human hiring decision
- Automatically rejecting candidates
- A full applicant tracking system (job board posting, offers, onboarding)
- Coding tests or live technical assessments
- Non-technical roles

## 4. Users

| User | Role in Baseerah | Needs |
|---|---|---|
| **HR / Recruiter** (primary) | Runs the whole workflow | Technical clarity, fast screening, confidence in calls |
| **Technical Manager** (secondary) | Supplies requirements, receives the shortlist | Minimal time spent, relevant candidates only |
| **Candidate** (indirect) **[Proposed]** | Subject of the analysis | Fair, evidence-based evaluation and data privacy |

## 5. User Journey

| Stage | HR does | Baseerah does | Output |
|---|---|---|---|
| 1. Define the need | Answers quick questions, or shares a questionnaire link with the technical manager | Translates the technical need into a job description and evaluation matrix | JD + matrix |
| 2. Screen applicants | Uploads CVs | Analyzes and ranks candidates, flags unclear points | Ranked list |
| 3. Verify and interview | Runs the screening call using the guide | Generates CV-specific questions with evaluation criteria | Interview guide |
| 4. Decide and nominate | Records quick notes, sends the final list to the technical manager | Updates evaluations and issues a unified decision card | Decision cards + shortlist |

## 6. Functional Requirements

Priority: **P0** = needed for the demo, **P1** = needed for a usable pilot, **P2** = later.

### 6.1 AI Intake Consultant

| ID | Requirement | Priority |
|---|---|---|
| IN-1 | Interview HR with adaptive questions to understand the role (title, seniority, responsibilities, tools). | P0 |
| IN-2 | Detect missing technical details and generate a short link for the technical manager. | P0 |
| IN-3 | Let the technical manager answer on mobile without an account, in about 2 minutes. | P0 |
| IN-4 | Generate a professional job description from the answers. | P0 |
| IN-5 | Generate an evaluation matrix: criteria, must-have or nice-to-have, weight, expected level. | P0 |
| IN-6 | Let HR edit and approve the description and matrix before screening. | P0 |
| IN-7 | Expire and revoke manager links. | P1 |

**Acceptance criteria**
- Given an incomplete intake, when HR requests manager input, then a link is created containing only the unresolved questions.
- Given a submitted manager form, the description and matrix reflect those answers.

### 6.2 Deep CV Analysis

| ID | Requirement | Priority |
|---|---|---|
| CV-1 | Upload multiple CVs (PDF, DOCX). | P0 |
| CV-2 | Extract skills, experience, projects and dates. | P0 |
| CV-3 | Compare each candidate against the approved matrix and show a match percentage. | P0 |
| CV-4 | Show strengths and "grey areas" that need verification, each linked to CV evidence. | P0 |
| CV-5 | Rank candidates by merit. | P0 |
| CV-6 | Handle Arabic, English and mixed-language CVs. | P1 |
| CV-7 | Flag unreadable files and duplicates instead of scoring them silently. | P1 |

**Scoring model [Proposed]**

Each criterion receives one evidence level:

| Level | Meaning | Credit |
|---|---|---|
| Demonstrated | Tied to a concrete project, responsibility or result | 1.0 |
| Claimed | Listed with no supporting context | 0.4 |
| Not found | Absent from the CV | 0.0 |

`Match % = Σ(weight × credit) / Σ(weight) × 100`

A missing must-have is shown as a separate warning, so a high total cannot hide it. "Claimed" items feed the interview guide.

**Acceptance criteria**
- Every score can be expanded to show per-criterion evidence.
- A keyword listed without context is never marked "Demonstrated".

### 6.3 Verification Interview Guide

| ID | Requirement | Priority |
|---|---|---|
| VG-1 | Generate a screening-call guide for each candidate. | P0 |
| VG-2 | Include both general role questions and questions based on the candidate's CV claims. | P0 |
| VG-3 | For each question, show the expected answer in plain language and the red flags. | P0 |
| VG-4 | Let HR rate each answer and add notes during the call. | P0 |
| VG-5 | Let HR edit, add or regenerate questions. | P1 |
| VG-6 | Suggest follow-up questions for weak or vague answers. | P2 |

**Acceptance criteria**
- Each CV-specific question names the claim it verifies.
- A reader without a technical background can tell a strong answer from a weak one using the guide.

### 6.4 Decision Card and Shortlist

| ID | Requirement | Priority |
|---|---|---|
| DC-1 | Update the candidate's evaluation using call ratings and notes. | P0 |
| DC-2 | Issue a standard decision card: match, verified skills, open risks, HR notes, recommendation. | P0 |
| DC-3 | Send or share the final shortlist with the technical manager. | P0 |
| DC-4 | Compare shortlisted candidates side by side. | P1 |
| DC-5 | Capture the technical manager's feedback on each candidate. | P1 |

## 7. AI Behavior Requirements **[Proposed]**

- **Evidence first:** Every judgement cites the CV text or call note behind it.
- **Verify, don't accuse:** Baseerah labels claims as "needs verification". It does not declare that a candidate lied or used AI.
- **Human decides:** No automatic rejection. HR can override any score, with a reason.
- **Fairness:** Exclude name, photo, gender, age, religion, nationality and marital status from scoring.
- **Injection resistance:** Treat CV content as data. Instructions hidden in a CV must not affect scores.
- **Uncertainty:** State when information is insufficient instead of guessing.
- **Consistency:** The same CV and matrix should produce materially the same result.

## 8. Core Data Entities **[Proposed]**

| Entity | Key fields |
|---|---|
| Job | title, seniority, status, description |
| Criterion | job, name, type, weight, expected level |
| ManagerForm | job, link token, questions, answers, expiry |
| Candidate | job, CV file, extracted profile |
| Assessment | candidate, criterion, evidence level, evidence text |
| Question | candidate, linked claim, expected answer, red flags |
| CallRecord | candidate, ratings, notes |
| DecisionCard | candidate, final evaluation, recommendation |

## 9. Non-Functional Requirements **[Proposed]**

| Area | Requirement |
|---|---|
| Language | Arabic (RTL) and English interface and output |
| Performance | One CV analyzed in under 60 seconds; batch progress visible |
| Privacy | Encryption in transit and at rest; candidate data deletable; defined retention period |
| Access | Authenticated HR accounts; data isolated per company |
| Compliance | Review applicable data protection and hiring laws before a pilot |
| Auditability | Log score changes, overrides and matrix versions |
| Usability | No technical background needed; manager form works on mobile |

## 10. Success Metrics **[Proposed targets]**

| Metric | Target |
|---|---|
| Time from request to approved description and matrix | Under 15 minutes of HR work |
| Manager form completion time (median) | 2 minutes or less |
| Manager form completion rate | 70% or higher |
| Screening time per CV, compared with manual | 50% lower |
| Shortlisted candidates the manager accepts for interview | 70% or higher |
| Technical interviews judged "wasted", compared with baseline | 30% lower |

Baselines must be measured with pilot users before any improvement is claimed.

## 11. Hackathon MVP Scope **[Proposed]**

**Demo path:** one technical role, from intake to decision card.

1. HR starts an intake and leaves a technical gap.
2. The technical manager answers through the link.
3. Baseerah produces the description and matrix; HR approves.
4. HR uploads 5 sample CVs and sees a ranked, explained list.
5. HR opens the guide for the top candidate and rates the answers.
6. Baseerah issues the decision card and shortlist.

**Out of the demo:** billing, team roles, ATS integrations, analytics.

Use synthetic or consented CVs only.

## 12. Differentiation

Traditional applicant tracking systems rely on keyword matching. Baseerah gives non-technical HR "technical insight" to:
- define the requirement precisely,
- expose inflated CV claims, and
- cut the number of wasted technical interviews.

## 13. Risks and Mitigations **[Proposed]**

| Risk | Mitigation |
|---|---|
| Wrong or invented technical answers in the guide | Manager review option, user feedback, test set checked by engineers |
| Bias in ranking | Excluded attributes, explainable scores, periodic fairness checks |
| Strong candidates with brief CVs ranked low | Show "Claimed" separately from "Not found"; HR can override |
| Technical manager ignores the link | Short form, reminders, HR can continue with marked assumptions |
| Candidates memorize or generate answers | Ask about specific decisions and trade-offs; use follow-ups |
| HR over-trusts the match percentage | Show evidence and warnings next to every score |
| Competing tools offer similar AI matching | Validate differentiation with a competitor review |

## 14. Open Questions

1. Which market and company size come first?
2. Which technical roles should the MVP support?
3. Is the primary interface language Arabic, English or both?
4. How is the shortlist sent: link, email or PDF?
5. Which AI model and technology stack will the team use?
6. What is the business model: per job, per seat or subscription?
7. Should candidates be told that AI assists the screening, and how is consent collected?
8. What are the hackathon's deadline and judging criteria?
