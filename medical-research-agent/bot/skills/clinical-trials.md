---
description: Use when the user wants clinical trials by condition, drug, NCT ID, recruitment status, or eligibility.
---

# Clinical trials

1. Load `clinicaltrials-database`.
2. Search with `clinicaltrials_search`. Use `status: RECRUITING` when the user wants open trials.
3. Fetch details with `clinicaltrials_fetch` for NCT IDs you will discuss.
4. Report NCT ID, title, status, phase, conditions, and the ClinicalTrials.gov URL.
5. Do not claim a person is eligible. Eligibility needs a clinician and the full protocol.
