# 05: Fair Holistic AI CV Evaluation & Ranked Evidence List

**What to build:** Evaluate every extracted, **Blind Screening**-redacted CV holistically against the approved **Evaluation Matrix** using a strict fairness-focused AI prompt via Vercel AI SDK structured output. For each candidate, the evaluator classifies every **Criterion** (`Demonstrated`, `Claimed`, or `Not found`), assigns an overall match percentage, cites verbatim CV quotes for every judgement, flags missing must-have criteria separately, and avoids bias against concise CVs or rewards for bare keyword stuffing. HR views a ranked candidate list with expandable per-**Criterion** evidence, strengths, and **Claimed** items ready for verification.

**Blocked by:** 04: CV Upload, liteparse_parser Extraction & Blind Screening

**Status:** done

- [x] Evaluation pipeline runs per candidate with live status (`analyzing` → `done` | `error`) and sends only **Blind Screening**-redacted text wrapped against prompt injection.
- [x] Strict fairness system prompt and Zod-validated structured output classify each **Criterion** as `Demonstrated`, `Claimed`, or `Not found`, provide an overall match percentage and fairness rationale, and attach verbatim CV quotes.
- [x] Missing must-have **Criterion** items trigger explicit warning badges alongside the match score so a high total never hides a missing requirement.
- [x] Candidates appear ranked by match/merit, and HR can expand any candidate to inspect per-**Criterion** evidence, verbatim quotes, strengths, and **Claimed** items.
- [x] A real Playwright E2E test runs live Groq evaluation on real Arabic/English CV fixtures, verifies prompt-injection resistance, validates verbatim quotes and missing must-have warnings, and confirms ranking display.
