# 02: AI Intake Consultant, Job Description & Evaluation Matrix Approval

**What to build:** Deliver the end-to-end role definition flow inside an HR **Workspace**. HR creates a new role and chats with the adaptive AI Intake Consultant (powered by the environment-configured Vercel AI SDK provider defaulting to Groq, generating in the active UI language). Once sufficient context is gathered (or unresolved gaps are noted), Baseerah generates a professional job description (with an optional AI-assisted screening transparency notice) and a weighted **Evaluation Matrix** of `Criterion` items marked must-have or nice-to-have with expected levels. HR can edit, reorder, add, or remove `Criterion` items and approve the final job description and **Evaluation Matrix** before screening begins.

**Blocked by:** 01: Bilingual App Shell, Supabase Auth Workspace & Demo Login

**Status:** done

- [x] AI provider abstraction reads `AI_PROVIDER` and `AI_MODEL` from environment variables (defaulting to Groq and `openai/gpt-oss-120b`) and supports swapping providers without code changes.
- [x] Adaptive intake chat asks focused role-clarifying questions and persists conversation state in the HR **Workspace**.
- [x] Baseerah generates a job description (with optional candidate AI-screening disclosure footer) and an **Evaluation Matrix** of weighted `Criterion` items in the active UI language (`ar` or `en`).
- [x] HR can edit the job description and every **Criterion** (name, must-have vs nice-to-have, weight, expected level) and explicitly approve the matrix, locking a versioned snapshot.
- [x] Toggling the UI language does not mutate or auto-translate previously saved jobs; newly generated jobs use the active language.
- [x] A real Playwright E2E test runs the intake conversation against the live Groq API, generates, edits, and approves a job description and **Evaluation Matrix**, and verifies persistence.
