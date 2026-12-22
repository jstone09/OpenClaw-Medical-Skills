---
name: medical-research-router
description: Route a medical research question to the right OpenClaw skills and database tools. Use for literature reviews, disease briefs, drug questions, trial searches, guideline lookups, and evidence checks.
---

# Medical research router

1. Restate the question as a research task: literature, disease, drug, trial, guideline, safety, genetics, or methods.
2. Call `list_medical_skills` with that topic. Prefer `coreOnly: true` first.
3. Call `read_medical_skill` for the top matching skills and follow those workflows.
4. Retrieve sources with the database tools. Do not invent identifiers.
5. Return cited findings, limits, and the skill ids used.

## Default skill map

| Task | Start with |
| --- | --- |
| Papers or recent studies | `pubmed-database`, `literature-search` |
| Disease overview | `tooluniverse-disease-research` |
| Drug profile or safety | `tooluniverse-drug-research`, `fda-database` |
| Trials | `clinicaltrials-database` |
| Guidelines | `tooluniverse-clinical-guidelines` |
| Target or repurposing | `medical-research-toolkit`, `opentargets-database`, `chembl-database` |
| Evidence quality | `scientific-critical-thinking`, `literature-review` |
