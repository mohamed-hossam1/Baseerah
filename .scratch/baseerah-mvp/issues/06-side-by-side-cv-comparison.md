# 06: Side-by-Side Candidate Comparison (2–4 CVs)

**What to build:** Give HR a side-by-side comparison workspace for any approved job so they can select between 2 and 4 evaluated candidates from the ranked list and compare them **Criterion** by **Criterion** on a single screen. The comparison matrix displays overall match percentage, each **Criterion**'s evidence level (`Demonstrated`, `Claimed`, `Not found`) with inspectable quotes, missing must-have warnings, unresolved **Open Risk** counts, and **Screening Call** status.

**Blocked by:** 05: Fair Holistic AI CV Evaluation & Ranked Evidence List

**Status:** done

- [x] HR can select 2 to 4 candidates from the ranked list (enforcing min 2 / max 4 selection feedback) and open the comparison view.
- [x] Comparison table aligns selected candidates in columns against every **Criterion** row from the approved **Evaluation Matrix**, showing evidence levels, expandable CV quotes, overall match %, missing must-have warnings, **Open Risk** counts, and **Screening Call** status.
- [x] Comparison view renders cleanly in both Arabic (RTL) and English (LTR) with sticky candidate headers and clear visual distinction across evidence levels.
- [x] A real Playwright E2E test selects evaluated candidates from the ranked list, opens the comparison view, and verifies all **Criterion** rows, warnings, and RTL/LTR rendering.
