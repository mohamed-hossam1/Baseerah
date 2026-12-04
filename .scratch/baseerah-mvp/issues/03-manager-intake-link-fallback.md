# 03: Mobile Technical Manager Intake Link & Assumption Fallback

**What to build:** Enable collaboration between non-technical HR and a technical manager without requiring the manager to create an account. When the AI Intake Consultant detects unresolved technical gaps, HR generates a cryptographic shareable link for the technical manager showing only the missing technical questions in a mobile-friendly ~2-minute questionnaire. Submitting the manager form automatically updates the job description and **Evaluation Matrix** to reflect the answers. If the manager has not replied yet, HR can choose to proceed with clearly marked AI assumptions so the hiring workflow is never blocked.

**Blocked by:** 02: AI Intake Consultant, Job Description & Evaluation Matrix Approval

**Status:** done

- [x] Incomplete technical intake produces an unguessable manager intake link containing only unresolved technical questions.
- [x] Opening the link on mobile or desktop works without authentication, displays cleanly in the job's language, and validates answers.
- [x] Submitting manager answers updates the job description and **Evaluation Matrix** in the HR **Workspace** and marks the form completed.
- [x] HR has an explicit action to proceed with clearly marked AI assumptions when the manager link has not been answered.
- [x] Invalid or unknown tokens return a safe not-found state without exposing **Workspace** data.
- [x] A real Playwright E2E test verifies generating the manager link, submitting answers as an unauthenticated technical manager, seeing the **Evaluation Matrix** update, and exercising the proceed-with-assumptions fallback.
