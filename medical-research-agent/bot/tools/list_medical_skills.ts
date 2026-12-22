import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { loadCatalog, searchCatalog } from "../lib/catalog.js";

export default defineTool({
  description:
    "Search the OpenClaw medical skill catalog. Use before a research task to pick skills for literature, trials, drugs, diseases, guidelines, or omics.",
  effect: "read",
  inputSchema: z.object({
    query: z.string().min(1),
    coreOnly: z.boolean().optional(),
    limit: z.number().int().min(1).max(30).optional(),
  }),
  async execute({ query, coreOnly, limit }) {
    const catalog = await loadCatalog();
    const matches = searchCatalog(catalog, query, {
      coreOnly: coreOnly ?? false,
      limit: limit ?? 12,
    });
    return {
      skillCount: catalog.skillCount,
      query,
      matches,
    };
  },
});
