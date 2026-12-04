# 07: Screening Call Guide, Live Ratings & Audited Overrides

**What to build:** Equip non-technical HR to run a structured **Screening Call** for any evaluated candidate. Baseerah generates a tailored guide containing general role questions and **Verification Question** items linked to specific **Claimed** items from the CV, each paired with plain-language expected answers and red flags. During or after the call, HR can edit, add, or regenerate questions, rate each answer, record notes, and override any **Criterion** evidence level or overall match score with a mandatory written reason—preserving the original AI evaluation and recording a full audit log.

**Blocked by:** 05: Fair Holistic AI CV Evaluation & Ranked Evidence List

**Status:** done

- [x] Candidate **Screening Call** guide generates general role questions plus **Verification Question** items explicitly naming the **Claimed** item each verifies, with plain-language expected answers and red flags.
- [x] HR can edit, add, or regenerate individual questions, rate candidate answers, and save call notes persistently.
- [x] HR can override any **Criterion** evidence level or overall match score only by providing a non-empty reason; the original AI evaluation remains preserved alongside an audit trail entry (actor, old value, new value, reason, timestamp).
- [x] Overrides immediately update the candidate's effective score and ranking in the job list.
- [x] A real Playwright E2E test generates the guide via live Groq, rates answers, saves notes, performs a score override with a reason, and verifies audit persistence and updated ranking.
