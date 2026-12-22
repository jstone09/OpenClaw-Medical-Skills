---
description: Use when the user asks about a drug, indication, label, adverse events, interactions, or repurposing.
---

# Drug research

1. Load `tooluniverse-drug-research` and `fda-database`.
2. Resolve the compound with `chembl_search`.
3. Fetch labeling with `openfda_label` and safety reports with `openfda_events`.
4. Search trials with `clinicaltrials_search` using the intervention name.
5. Report identity, indications, warnings, trial status, and evidence limits. This is not prescribing advice.
