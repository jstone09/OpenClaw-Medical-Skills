import { readFile } from "node:fs/promises";
import path from "node:path";

export type SkillRecord = {
  id: string;
  name: string;
  description: string;
  path: string;
  coreResearch: boolean;
};

export type SkillCatalog = {
  source: string;
  skillCount: number;
  coreResearchSkills: string[];
  skills: SkillRecord[];
};

const vendorRoot = path.resolve(import.meta.dirname, "../../vendor");

export async function loadCatalog(): Promise<SkillCatalog> {
  const raw = await readFile(path.join(vendorRoot, "skills.json"), "utf8");
  return JSON.parse(raw) as SkillCatalog;
}

export async function readSkillMarkdown(skillId: string): Promise<string> {
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(skillId)) {
    throw new Error("Skill id must be a folder name from the catalog.");
  }
  const skillPath = path.join(vendorRoot, "skills", skillId, "SKILL.md");
  return readFile(skillPath, "utf8");
}

export function searchCatalog(
  catalog: SkillCatalog,
  query: string,
  options: { coreOnly?: boolean; limit?: number } = {},
): SkillRecord[] {
  const limit = options.limit ?? 12;
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((term) => term.length > 1);

  const scored = catalog.skills
    .filter((skill) => (options.coreOnly ? skill.coreResearch : true))
    .map((skill) => {
      const haystack = `${skill.id} ${skill.name} ${skill.description}`.toLowerCase();
      const score = terms.reduce(
        (total, term) => total + (haystack.includes(term) ? 1 : 0),
        skill.coreResearch ? 0.25 : 0,
      );
      return { skill, score };
    })
    .filter((entry) => (terms.length === 0 ? true : entry.score > 0))
    .sort((a, b) => b.score - a.score || a.skill.id.localeCompare(b.skill.id));

  return scored.slice(0, limit).map((entry) => entry.skill);
}
