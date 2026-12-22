import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson } from "../lib/http.js";

export default defineTool({
  description:
    "Search ChEMBL for a compound or drug name. Returns ChEMBL IDs, preferred names, max clinical phase, and molecule type.",
  effect: "read",
  inputSchema: z.object({
    query: z.string().min(1),
    limit: z.number().int().min(1).max(10).optional(),
  }),
  async execute({ query, limit }) {
    const url = new URL("https://www.ebi.ac.uk/chembl/api/data/molecule/search.json");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", String(limit ?? 5));

    const data = (await fetchJson(url.toString())) as {
      molecules?: Array<{
        molecule_chembl_id?: string;
        pref_name?: string;
        max_phase?: number;
        molecule_type?: string;
      }>;
    };

    return {
      query,
      molecules: (data.molecules ?? []).map((molecule) => ({
        chemblId: molecule.molecule_chembl_id ?? "",
        name: molecule.pref_name ?? "",
        maxPhase: molecule.max_phase ?? null,
        moleculeType: molecule.molecule_type ?? "",
        url: molecule.molecule_chembl_id
          ? `https://www.ebi.ac.uk/chembl/compound_report_card/${molecule.molecule_chembl_id}/`
          : "",
      })),
    };
  },
});
