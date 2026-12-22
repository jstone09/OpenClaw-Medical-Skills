import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson } from "../lib/http.js";

type Study = {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string };
    statusModule?: { overallStatus?: string };
    designModule?: { phases?: string[] };
    conditionsModule?: { conditions?: string[] };
  };
};

export default defineTool({
  description:
    "Search ClinicalTrials.gov by condition, intervention, or free-text term. Use for recruiting or ongoing studies.",
  effect: "read",
  inputSchema: z.object({
    condition: z.string().optional(),
    intervention: z.string().optional(),
    term: z.string().optional(),
    status: z.string().optional(),
    pageSize: z.number().int().min(1).max(20).optional(),
  }),
  async execute({ condition, intervention, term, status, pageSize }) {
    if (!condition && !intervention && !term) {
      throw new Error("Provide condition, intervention, or term.");
    }
    const url = new URL("https://clinicaltrials.gov/api/v2/studies");
    if (condition) url.searchParams.set("query.cond", condition);
    if (intervention) url.searchParams.set("query.intr", intervention);
    if (term) url.searchParams.set("query.term", term);
    if (status) url.searchParams.set("filter.overallStatus", status);
    url.searchParams.set("pageSize", String(pageSize ?? 8));
    url.searchParams.set("countTotal", "true");

    const data = (await fetchJson(url.toString())) as {
      studies?: Study[];
      totalCount?: number;
    };
    const studies = (data.studies ?? []).map((study) => {
      const protocol = study.protocolSection ?? {};
      const nctId = protocol.identificationModule?.nctId ?? "";
      return {
        nctId,
        title: protocol.identificationModule?.briefTitle ?? "",
        status: protocol.statusModule?.overallStatus ?? "",
        phases: protocol.designModule?.phases ?? [],
        conditions: protocol.conditionsModule?.conditions ?? [],
        url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : "",
      };
    });

    return {
      totalCount: data.totalCount ?? studies.length,
      studies,
    };
  },
});
