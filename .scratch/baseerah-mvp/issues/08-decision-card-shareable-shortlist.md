# 08: Decision Card & Read-Only Shareable Shortlist

**What to build:** Complete the pre-technical hiring loop by synthesizing **Screening Call** ratings, HR notes, and overrides into an updated candidate evaluation and a standardized **Decision Card** (match percentage, verified skills, unresolved **Open Risk** items, HR notes, and nomination recommendation). HR can curate a shortlist for the job and generate an unguessable read-only shareable link (`/s/[token]`) for the technical manager displaying the ranked shortlisted candidates and their **Decision Card**s with clean Print-to-PDF support.

**Blocked by:** 07: Screening Call Guide, Live Ratings & Audited Overrides

**Status:** done

- [x] Completing or updating a **Screening Call** updates the candidate's evaluation and generates/refreshes their **Decision Card** with verified skills, unresolved **Open Risk** items, HR notes, and recommendation.
- [x] HR can add/remove evaluated candidates to the shortlist and generate a cryptographic read-only shortlist link (`/s/[token]`).
- [x] Opening the shortlist link works without authentication, renders **Decision Card**s cleanly on mobile and desktop in the job's language, and includes clean Print-to-PDF styling.
- [x] Invalid shortlist tokens return a safe not-found state without leaking **Workspace** data.
- [x] A real Playwright E2E test runs through **Decision Card** generation after a **Screening Call**, creates a shortlist link, opens `/s/[token]` in an unauthenticated browser context, and verifies all card fields and print view readiness.
