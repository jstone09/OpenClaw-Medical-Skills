# Medical Research Agent

Agent SDK project for the Grok medical research agent.

It searches PubMed, ClinicalTrials.gov, openFDA, ChEMBL, and Open Targets, and it can load any of the 869 skills vendored from this repository.

## Run

```bash
npx --yes "@grok/agent-sdk@0.8.5" validate --dir .
npx --yes "@grok/agent-sdk@0.8.5" tool call pubmed_search --dir . --input '{"query":"myasthenia gravis treatment","retmax":3}'
npx --yes "@grok/agent-sdk@0.8.5" dev --dir .
```

Optional secrets: `NCBI_API_KEY`, `NCBI_EMAIL`, `FDA_API_KEY`.

Refresh vendored skills after library changes:

```bash
python3 ../scripts/sync_grok_medical_agent.py
```
