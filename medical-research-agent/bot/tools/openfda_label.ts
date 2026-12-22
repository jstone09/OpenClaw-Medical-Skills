import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson, withFdaKey } from "../lib/http.js";

export default defineTool({
  description:
    "Fetch FDA drug labeling by brand or generic name, including indications, warnings, and boxed warning text when present.",
  effect: "read",
  inputSchema: z.object({
    drugName: z.string().min(1),
  }),
  async execute({ drugName }) {
    const safeName = drugName.replaceAll('"', "");
    const url = withFdaKey(new URL("https://api.fda.gov/drug/label.json"));
    url.searchParams.set(
      "search",
      `openfda.brand_name:"${safeName}" OR openfda.generic_name:"${safeName}"`,
    );
    url.searchParams.set("limit", "1");

    const data = (await fetchJson(url.toString())) as {
      results?: Array<{
        openfda?: { brand_name?: string[]; generic_name?: string[] };
        indications_and_usage?: string[];
        boxed_warning?: string[];
        warnings?: string[];
        warnings_and_cautions?: string[];
      }>;
    };
    const label = data.results?.[0];
    if (!label) {
      return { drugName, found: false };
    }
    return {
      drugName,
      found: true,
      brandName: label.openfda?.brand_name ?? [],
      genericName: label.openfda?.generic_name ?? [],
      indications: (label.indications_and_usage ?? []).join("\n").slice(0, 4000),
      boxedWarning: (label.boxed_warning ?? []).join("\n").slice(0, 4000),
      warnings: (label.warnings ?? label.warnings_and_cautions ?? [])
        .join("\n")
        .slice(0, 4000),
    };
  },
});
