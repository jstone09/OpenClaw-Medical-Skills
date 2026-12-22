---
description: Use when the user wants papers, a literature review, recent studies, or citation-backed evidence on a biomedical topic.
---

# Literature review

1. Load `pubmed-database` and `literature-review` with `read_medical_skill`.
2. Convert the question into a PubMed query. Use MeSH when the skill recommends it.
3. Call `pubmed_search`, then `pubmed_fetch` for the papers you will cite.
4. Separate systematic reviews, RCTs, observational studies, and preprints.
5. Cite every claim with PMID and a PubMed URL.
