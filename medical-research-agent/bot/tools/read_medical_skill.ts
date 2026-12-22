import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { loadCatalog, readSkillMarkdown } from "../lib/catalog.js";

export default defineTool({
  description:
    "Load one OpenClaw medical skill by catalog id, for example pubmed-database or tooluniverse-disease-research. Call this before following that skill's workflow.",
  effect: "read",
  inputSchema: z.object({
    skillId: z.string().min(1),
  }),
  async execute({ skillId }) {
    const catalog = await loadCatalog();
    const record = catalog.skills.find(
      (skill) => skill.id === skillId || skill.name === skillId,
    );
    if (!record) {
      throw new Error(`Unknown skill id: ${skillId}`);
    }
    const markdown = await readSkillMarkdown(record.id);
    return {
      id: record.id,
      name: record.name,
      description: record.description,
      coreResearch: record.coreResearch,
      markdown,
    };
  },
});
