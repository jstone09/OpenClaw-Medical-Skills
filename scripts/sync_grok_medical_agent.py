#!/usr/bin/env python3
"""Build the Grok medical-research skill catalog and vendored SKILL.md copies."""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = ROOT / "skills"
CATALOG_PATH = ROOT / "catalog" / "skills.json"
VENDOR_DIR = ROOT / "medical-research-agent" / "vendor" / "skills"

CORE_RESEARCH_SKILLS = [
    "pubmed-search",
    "pubmed-database",
    "literature-search",
    "literature-review",
    "biomedical-search",
    "medical-research-toolkit",
    "medical-specialty-briefs",
    "clinicaltrials-database",
    "clinical-trials-search",
    "tooluniverse-clinical-trial-design",
    "tooluniverse-clinical-trial-matching",
    "tooluniverse-clinical-guidelines",
    "tooluniverse-disease-research",
    "tooluniverse-literature-deep-research",
    "tooluniverse-drug-research",
    "tooluniverse-drug-repurposing",
    "tooluniverse-drug-drug-interaction",
    "tooluniverse-pharmacovigilance",
    "tooluniverse-target-research",
    "tooluniverse-rare-disease-diagnosis",
    "fda-database",
    "chembl-database",
    "opentargets-database",
    "clinvar-database",
    "uniprot-database",
    "research-lookup",
    "research-literature",
    "scientific-critical-thinking",
    "citation-management",
    "epidemiologist-analyst",
]


def skill_markdown_path(skill_dir: Path) -> Path | None:
    for name in ("SKILL.md", "SKILL.MD"):
        candidate = skill_dir / name
        if candidate.exists():
            return candidate
    return None


def parse_frontmatter(text: str) -> dict:
    match = re.search(r"(?m)^---\n(.*?)\n---", text, re.DOTALL)
    if not match:
        return {}
    data = yaml.safe_load(match.group(1)) or {}
    return data if isinstance(data, dict) else {}


def collect_skills() -> list[dict]:
    records: list[dict] = []
    for skill_dir in sorted(p for p in SKILLS_DIR.iterdir() if p.is_dir()):
        md_path = skill_markdown_path(skill_dir)
        if md_path is None:
            continue
        text = md_path.read_text(encoding="utf-8", errors="replace")
        frontmatter = parse_frontmatter(text)
        name = str(frontmatter.get("name") or skill_dir.name).strip()
        description = str(frontmatter.get("description") or "").strip()
        records.append(
            {
                "id": skill_dir.name,
                "name": name,
                "description": description,
                "path": f"skills/{skill_dir.name}/{md_path.name}",
                "coreResearch": skill_dir.name in CORE_RESEARCH_SKILLS,
            }
        )
    return records


def vendor_skill_markdown(records: list[dict]) -> None:
    if VENDOR_DIR.exists():
        shutil.rmtree(VENDOR_DIR)
    VENDOR_DIR.mkdir(parents=True, exist_ok=True)
    for record in records:
        source = ROOT / record["path"]
        dest_dir = VENDOR_DIR / record["id"]
        dest_dir.mkdir(parents=True, exist_ok=True)
        dest = dest_dir / "SKILL.md"
        dest.write_text(source.read_text(encoding="utf-8", errors="replace"), encoding="utf-8")


def main() -> None:
    records = collect_skills()
    CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    catalog = {
        "source": "OpenClaw-Medical-Skills",
        "skillCount": len(records),
        "coreResearchSkills": CORE_RESEARCH_SKILLS,
        "skills": records,
    }
    CATALOG_PATH.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    vendor_skill_markdown(records)
    vendor_catalog = ROOT / "medical-research-agent" / "vendor" / "skills.json"
    vendor_catalog.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(records)} skills to {CATALOG_PATH} and {VENDOR_DIR}")


if __name__ == "__main__":
    main()
