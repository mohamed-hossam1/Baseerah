# Holistic Fairness-First AI CV Evaluation with Blind Screening

We delegate full CV evaluation (per-**Criterion** assessment, overall match score, strengths, and **Claimed** items) to the LLM via structured output (`generateObject`) governed by a strict fairness and anti-bias system prompt, preceded by a **Blind Screening** redaction pass that strips PII and demographic signals from the extracted CV text.

## Considered Options

- **Deterministic scoring formula in application code**: We initially proposed restricting the LLM to `1.0 / 0.4 / 0.0` classification while computing `Match %` deterministically in code. We dropped it because rigid credit weights penalize strong candidates with concise CVs and miss contextual nuance that a fairness-focused AI rubric captures better.

## Consequences

- Every AI score must cite a verbatim CV quote and include a fairness check against keyword stuffing and concise-CV bias; HR retains full override authority with audit logging.
- Blind redaction must run on extracted `liteparse_parser` text before the prompt is sent to the model so name, gender, age, nationality, religion, and marital status cannot influence scoring.
