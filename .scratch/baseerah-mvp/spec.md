Status: ready-for-agent

# Baseerah (بَصيرة) — Hackathon MVP Specification

## Problem Statement

HR teams in MENA tech startups and SMEs (50–250 employees) struggle to hire for technical roles because they lack the technical depth to pin down seniority, tools, and real job requirements with hiring managers. That gap produces generic job descriptions and floods pipelines with unsuitable applicants. At the same time, AI-polished CVs make it difficult for non-technical recruiters to tell whether a candidate actually applied a skill in real projects or merely listed keywords, leading to wasted engineering interviews and inconsistent hiring decisions.

## Solution

Baseerah (بَصيرة) is a bilingual (Arabic RTL / English LTR) AI technical hiring assistant that equips each HR user with an isolated **Workspace** to run the full pre-technical hiring loop:

1. **AI Intake Consultant**: Guides HR through an adaptive conversation to clarify role requirements, captures unresolved technical gaps in a 2-minute mobile-friendly link for the technical manager, and produces an editable job description and **Evaluation Matrix**.
2. **Fair Blind CV Analysis & Side-by-Side Comparison**: Extracts text from uploaded PDF/DOCX CVs, strips personal and demographic identifiers through **Blind Screening**, evaluates each candidate holistically using a strict anti-bias AI prompt grounded in verbatim CV evidence (**Demonstrated**, **Claimed**, **Not found**), ranks candidates, and supports side-by-side comparison of 2–4 candidates per **Criterion**.
3. **Screening Call Guide**: Generates per-candidate **Verification Question** items targeting **Claimed** skills and role fit, paired with plain-language expected answers and red flags, plus live note-taking and rating during the **Screening Call**.
4. **Decision Card & Shareable Shortlist**: Updates the candidate's evaluation after the **Screening Call**, surfaces unresolved **Open Risk** items, supports audited HR score overrides, issues a standardized **Decision Card**, and generates a read-only shortlist link (with browser Print-to-PDF support) for the technical manager.

## User Stories

1. As an HR recruiter, I want to sign up and log into my own account, so that my jobs, **Evaluation Matrix** records, and candidate CVs stay isolated inside my **Workspace**.
2. As a hackathon judge or demo evaluator, I want a one-click demo login button on the login screen, so that I can test the full workflow immediately without manual account creation.
3. As an HR recruiter, I want to switch the interface between Arabic (RTL) and English (LTR) at any time, so that I can work comfortably in my preferred language.
4. As an HR recruiter, I want new AI outputs (job descriptions, **Evaluation Matrix** criteria, **Verification Question** items, and **Decision Card** summaries) generated in the currently active UI language regardless of CV language, so that team deliverables match my chosen language while preserving previously saved records.
5. As an HR recruiter, I want to describe a technical role in an adaptive AI intake conversation, so that I can clarify title, seniority, responsibilities, and required tools without technical expertise.
6. As an HR recruiter, I want Baseerah to detect unresolved technical gaps during intake and generate a short shareable link for the technical manager, so that I do not have to guess technical expectations.
7. As a technical manager, I want to open the intake link on mobile without creating an account and answer only the unresolved questions in under two minutes, so that I can provide clarity with minimal time spent.
8. As an HR recruiter, I want an option to proceed with clearly marked AI assumptions if the technical manager has not responded yet, so that my workflow or live demo is never blocked.
9. As an HR recruiter, I want Baseerah to generate a professional job description (including an optional AI-assisted screening transparency notice) and an **Evaluation Matrix** with weighted must-have and nice-to-have **Criterion** items, so that all applicants are judged against explicit standards.
10. As an HR recruiter, I want to edit and approve the job description and **Evaluation Matrix** before screening CVs, so that I retain full control over hiring criteria.
11. As an HR recruiter, I want to confirm candidate consent or synthetic demo data usage when uploading multiple PDF or DOCX CVs, so that screening respects data privacy and hackathon rules.
12. As an HR recruiter, I want each uploaded CV stored securely and processed individually with live per-file status updates (parsing, analyzing, done, or error), so that one corrupt or unreadable file never blocks the rest of the batch and errors are surfaced visibly.
13. As a candidate (indirectly), I want Baseerah to perform **Blind Screening** by stripping my name, photo references, gender, age, nationality, religion, and marital status before AI evaluation, so that my score reflects merit alone.
14. As an HR recruiter, I want the AI evaluator to analyze Arabic, English, and mixed-language CVs holistically with a strict fairness prompt that rewards concrete project impact, resists prompt injection, does not penalize concise CVs, and does not reward keyword stuffing, so that rankings are accurate and fair.
15. As an HR recruiter, I want every **Criterion** assessment (`Demonstrated`, `Claimed`, or `Not found`) and overall match score backed by verbatim CV quotes and missing must-have warnings, so that I can inspect and trust the reasoning behind every rank.
16. As an HR recruiter, I want to select 2 to 4 candidates for the same role and compare them side by side **Criterion** by **Criterion**, including match scores, evidence levels, missing must-have warnings, **Open Risk** counts, and **Screening Call** status, so that I can quickly pick whom to advance.
17. As an HR recruiter, I want a tailored **Screening Call** guide per candidate containing general role questions and **Verification Question** items linked to specific **Claimed** items, each with plain-language expected answers and red flags, so that I can run a confident screening call without a technical background.
18. As an HR recruiter, I want to rate each answer and record call notes during the **Screening Call**, and optionally edit, add, or regenerate questions, so that call outcomes directly inform the next decision.
19. As an HR recruiter, I want to override a candidate's **Criterion** evidence level or overall assessment after the **Screening Call** with a required reason, so that human judgement always takes precedence while preserving the original AI assessment and an audit log.
20. As an HR recruiter, I want Baseerah to update the candidate's evaluation after the **Screening Call** and generate a standardized **Decision Card** showing match score, verified skills, unresolved **Open Risk** items, HR notes, and a recommendation, so that every shortlisted candidate is presented consistently.
21. As an HR recruiter, I want to generate a read-only shareable shortlist link for the technical manager showing the ranked candidates and their **Decision Card**s with clean Print-to-PDF support, so that the manager can review and nominate candidates without needing an account.
22. As a developer or operator, I want the AI provider and model configurable purely through environment variables (defaulting to Groq), so that I can swap providers or models without touching application code.

## Implementation Decisions

- **Application Stack & Visual System**:
  - Full-stack Next.js (App Router, TypeScript) with Tailwind CSS, Supabase (Auth, Postgres, Storage), Drizzle ORM, and Vercel AI SDK (`ai`).
  - UI styling and component primitives take direct inspiration from the `busmors-bolt` interface system: cosmic dark branding/navigation surfaces (`#080911`, `#121520`, `#171926`, `#1b1d30`), lavender work canvas (`#edf0fe`), electric purple primary actions (`#6437fc` / hover `#5229db`), semantic accent tokens (`#00b1ff`, `#ff3067`, `#e5b869`), pill buttons, 12px input corners, 16–22px content cards, modal/drawer rules, `AppShell`, `LanguageSwitcher`, `LoadingState`, `EmptyState`, and skeleton primitives.
  - Localized `[lang]` routing (`ar` with `dir="rtl"` paired with an Arabic sans-serif font alongside `Inter`, and `en` with `dir="ltr"`).

- **Workspace Isolation & Auth**:
  - Every HR account owns an isolated **Workspace** keyed by Supabase Auth `user_id`, enforced in database queries and Supabase Storage bucket/path policies.
  - Login page provides Email + Password auth alongside a one-click Demo Account sign-in button seeded with realistic demo credentials.
  - External links for the technical manager (intake form `/m/[token]` and read-only shortlist `/s/[token]`) use unguessable cryptographic tokens with no login required.

- **AI Provider Abstraction (ADR 0002)**:
  - A single AI provider factory module reads `AI_PROVIDER` and `AI_MODEL` from environment variables (defaulting to `groq` and a high-accuracy model), using Vercel AI SDK (`ai`) structured outputs (`generateObject` with Zod schemas) and streaming (`streamText`) where conversational.

- **CV Parsing, Blind Screening & Holistic Fairness Evaluation (ADR 0002 & ADR 0003)**:
  - Uploaded PDF/DOCX files are stored in private Supabase Storage per **Workspace** and processed individually with live status transitions (`parsing` → `analyzing` → `done` | `error`).
  - Server-side text extraction uses `liteparse_parser`. Unreadable, empty, or duplicate files are explicitly flagged rather than silently scored.
  - Before any text reaches the LLM, a **Blind Screening** redaction pass strips personal and demographic identifiers (names, contact info, photos/links cues, gender, age/DOB, nationality, religion, marital status) and wraps the remaining content as untrusted data to resist prompt injection.
  - A strong fairness-focused system prompt instructs the LLM to evaluate the candidate holistically against the approved **Evaluation Matrix**: assessing each **Criterion** (`Demonstrated`, `Claimed`, `Not found`), assigning an overall match percentage, citing verbatim CV quotes for every judgement, never declaring a candidate lied or used AI, never rewarding bare keyword stuffing, and never penalizing concise CVs without context checks.

- **Human-in-the-Loop Overrides & Audit Trail**:
  - HR never faces automatic rejections. HR can override any **Criterion** evidence level or overall match/recommendation with a written reason.
  - Original AI assessments are retained immutably; overrides create an audit log entry recording actor, previous value, new value, reason, and timestamp, and immediately update the **Decision Card** and shortlist order.

- **Core Domain Schema (Drizzle + Postgres)**:
  - Tables cover: Workspaces/Users, Jobs (including active UI/generation language, status, JD, AI disclosure flag), **Evaluation Matrix** & **Criterion** items (name, must-have vs nice-to-have, weight, expected level, version), Manager Intake Forms (token, unresolved questions, answers, skipped-with-assumptions flag), Candidates (storage key, extracted blind profile, processing status, duplicate/error flags), Assessments (per-criterion evidence level, verbatim quote, overall AI match & fairness rationale), Score Overrides (audit log), **Verification Question**s & **Screening Call** records (ratings, notes), and **Decision Card**s & Shareable Shortlist tokens.

- **Bilingual Generation Rule**:
  - The AI intake, JD, **Evaluation Matrix**, **Verification Question**s, and **Decision Card** outputs are generated in the active `[lang]` locale at the moment of creation. Toggling `[lang]` switches UI chrome and directionality immediately without mutating or auto-translating previously saved records.

## Testing Decisions

- **Single High-Level E2E Seam (Real Dependencies, No AI Mocks)**:
  - Tests exercise the real running Next.js application end-to-end via Playwright browser automation and real HTTP Route Handlers wired to real Supabase (Auth, Postgres, Storage), real `liteparse_parser`, and the real live Groq AI provider configured via `.env`.
  - No mocked LLM responses or stubbed AI seams are used in the E2E suite, ensuring full integration validity across parsing, prompt execution, Zod schema parsing, persistence, and UI rendering.
  - Tests assert only externally observable behavior: rendered DOM in both `ar` (RTL) and `en` (LTR), workspace isolation across users, HTTP status codes and persisted records, live per-CV status updates, side-by-side comparison table accuracy, **Blind Screening** redaction guarantees (verifying PII is stripped prior to LLM payload construction on real PDF/DOCX fixtures), audit log creation on overrides, and public token-gated manager/shortlist views.

- **Modules Under Test**:
  - End-to-end hiring workflow (`Workspace` auth → AI Intake & Manager Link → Matrix approval → Multi-CV upload, parsing & fair evaluation → Side-by-side comparison → **Screening Call** & Override → **Decision Card** & Shortlist sharing).
  - Document extraction and **Blind Screening** boundary against real Arabic, English, mixed-language, and corrupt CV fixtures.

## Out of Scope

- Automated candidate rejection or autonomous hiring decisions without HR action.
- Multi-user team roles, company-wide billing/subscriptions, or ATS integrations (lever, greenhouse, email SMTP sending).
- Candidate-facing portals, live coding tests, or automated follow-up question generation during calls (deferred to P1/P2).
- Manager link expiration/revocation UI and technical manager post-shortlist feedback forms (can be added post-MVP).

## Further Notes

- Business positioning targets MENA tech startups and SMEs (50–250 employees) with a tiered subscription per active open role.
- Never commit API keys or secrets (`.env` remains git-ignored); demo CVs used during hackathon judging must be synthetic or explicitly consented.
