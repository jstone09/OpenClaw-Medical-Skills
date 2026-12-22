import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson } from "../lib/http.js";

type ProtocolSection = {
  identificationModule?: {
    nctId?: string;
    briefTitle?: string;
    officialTitle?: string;
  };
  statusModule?: {
    overallStatus?: string;
    startDateStruct?: { date?: string };
  };
  designModule?: {
    phases?: string[];
    studyType?: string;
  };
  conditionsModule?: { conditions?: string[] };
  armsInterventionsModule?: {
    interventions?: Array<{ name?: string; type?: string }>;
  };
  eligibilityModule?: {
    eligibilityCriteria?: string;
    sex?: string;
    minimumAge?: string;
    maximumAge?: string;
  };
};

export default defineTool({
  description:
    "Fetch one ClinicalTrials.gov record by NCT ID, including status, design, eligibility, and interventions.",
  effect: "read",
  inputSchema: z.object({
    nctId: z.string().regex(/^NCT\d+$/i),
  }),
  async execute({ nctId }) {
    const id = nctId.toUpperCase();
    const data = (await fetchJson(
      `https://clinicaltrials.gov/api/v2/studies/${id}`,
    )) as { protocolSection?: ProtocolSection };
    const protocol = data.protocolSection ?? {};
    return {
      nctId: id,
      url: `https://clinicaltrials.gov/study/${id}`,
      title:
        protocol.identificationModule?.officialTitle ??
        protocol.identificationModule?.briefTitle ??
        "",
      status: protocol.statusModule?.overallStatus ?? "",
      startDate: protocol.statusModule?.startDateStruct?.date ?? "",
      studyType: protocol.designModule?.studyType ?? "",
      phases: protocol.designModule?.phases ?? [],
      conditions: protocol.conditionsModule?.conditions ?? [],
      interventions: (protocol.armsInterventionsModule?.interventions ?? []).map(
        (item) => ({
          name: item.name ?? "",
          type: item.type ?? "",
        }),
      ),
      eligibility: (protocol.eligibilityModule?.eligibilityCriteria ?? "").slice(
        0,
        4000,
      ),
      sex: protocol.eligibilityModule?.sex ?? "",
      minimumAge: protocol.eligibilityModule?.minimumAge ?? "",
      maximumAge: protocol.eligibilityModule?.maximumAge ?? "",
    };
  },
});
