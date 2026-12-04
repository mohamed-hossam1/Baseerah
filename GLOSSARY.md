# Baseerah (بَصيرة)

An AI technical hiring assistant that helps non-technical HR define technical roles, verify CV claims with evidence, run structured screening calls, and deliver decision cards to technical managers.

## Language

**Workspace**:
An isolated hiring environment owned by a single HR account, containing its jobs, **Evaluation Matrix** records, and candidate CVs.
_Avoid_: Organization, tenant, dashboard

**Evaluation Matrix**:
The approved set of weighted **Criterion** items used to score and rank candidates for a role.
_Avoid_: Scorecard, rubric, checklist

**Criterion**:
A single skill, experience, or requirement inside an **Evaluation Matrix**, marked as must-have or nice-to-have with a weight and expected level.
_Avoid_: Requirement item, tag, keyword

**Demonstrated**:
An evidence level assigned when a **Criterion** is backed by a concrete project, responsibility, or measurable result in the CV.
_Avoid_: Verified, proven, strong match

**Claimed**:
An evidence level assigned when a **Criterion** appears in the CV without supporting project context or evidence, feeding a **Verification Question**.
_Avoid_: Grey area, unverified, partial match

**Not found**:
An evidence level assigned when a **Criterion** is absent from the CV.
_Avoid_: Missing, failed

**Blind Screening**:
The redaction of personal and demographic identifiers from CV text before AI evaluation so scoring depends solely on merit and evidence.
_Avoid_: Anonymization pass, PII stripping

**Verification Question**:
A plain-language question in the screening guide designed to test a **Claimed** item or general role fit, paired with expected answers and red flags.
_Avoid_: Technical test question, interview prompt

**Screening Call**:
The structured pre-technical call conducted by HR using **Verification Question** items before nominating a candidate to the technical manager.
_Avoid_: Verification interview, phone screen

**Open Risk**:
A **Claimed** item or missing must-have **Criterion** that remains unresolved after the **Screening Call** and is surfaced on the **Decision Card**.
_Avoid_: Grey area, concern, red flag summary

**Decision Card**:
The standardized summary for a candidate combining **Evaluation Matrix** match, verified skills, **Open Risk** items, HR notes, and a nomination recommendation.
_Avoid_: Candidate profile, report card
