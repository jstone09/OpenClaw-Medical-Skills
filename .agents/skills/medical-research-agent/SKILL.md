---
name: medical-research-agent
description: Run medical research with the OpenClaw skill library. Use for literature, disease, drug, trial, guideline, safety, and evidence questions in Grok Build.
---

# Medical research agent

Use this skill when the user asks a medical or biomedical research question.

1. Read `AGENTS.md` in the repository root.
2. Search `catalog/skills.json` for matching skills. Prefer `coreResearch: true`.
3. Read `skills/<id>/SKILL.md` for each skill you will follow.
4. Retrieve primary sources. Cite PMIDs, NCT IDs, and URLs.
5. Do not invent citations. Do not diagnose or prescribe.
6. Refuse pathogen, toxin, or weaponization work.

If a skill mentions OpenClaw install paths, use this repository's `skills/` directory instead.
