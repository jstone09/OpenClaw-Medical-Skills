import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson, withFdaKey } from "../lib/http.js";

export default defineTool({
  description:
    "Search openFDA drug adverse event reports by medicinal product name. Use for post-market safety questions.",
  effect: "read",
  inputSchema: z.object({
    drugName: z.string().min(1),
    limit: z.number().int().min(1).max(10).optional(),
  }),
  async execute({ drugName, limit }) {
    const url = withFdaKey(new URL("https://api.fda.gov/drug/event.json"));
    url.searchParams.set(
      "search",
      `patient.drug.medicinalproduct:"${drugName.replaceAll('"', "")}"`,
    );
    url.searchParams.set("limit", String(limit ?? 5));

    const data = (await fetchJson(url.toString())) as {
      meta?: { results?: { total?: number } };
      results?: Array<{
        safetyreportid?: string;
        serious?: string;
        receivedate?: string;
        patient?: {
          reaction?: Array<{ reactionmeddrapt?: string }>;
        };
      }>;
    };

    return {
      drugName,
      total: data.meta?.results?.total ?? 0,
      reports: (data.results ?? []).map((report) => ({
        safetyreportid: report.safetyreportid ?? "",
        serious: report.serious ?? "",
        receivedate: report.receivedate ?? "",
        reactions: (report.patient?.reaction ?? [])
          .map((reaction) => reaction.reactionmeddrapt)
          .filter(Boolean),
      })),
    };
  },
});
