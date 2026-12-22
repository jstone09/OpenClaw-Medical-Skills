import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { withNcbiKey } from "../lib/http.js";

export default defineTool({
  description:
    "Fetch PubMed abstracts for one or more PMIDs. Use after pubmed_search when the title is not enough.",
  effect: "read",
  inputSchema: z.object({
    pmids: z.array(z.string().regex(/^\d+$/)).min(1).max(10),
  }),
  async execute({ pmids }) {
    const url = withNcbiKey(
      new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"),
    );
    url.searchParams.set("db", "pubmed");
    url.searchParams.set("id", pmids.join(","));
    url.searchParams.set("rettype", "abstract");
    url.searchParams.set("retmode", "text");

    const response = await fetch(url, {
      headers: {
        Accept: "text/plain",
        "User-Agent": "OpenClaw-Medical-Research-Agent/1.0 (research; grok)",
      },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      throw new Error(`PubMed fetch failed with HTTP ${response.status}`);
    }
    const text = await response.text();
    return {
      pmids,
      abstracts: text.slice(0, 20_000),
      urls: pmids.map((pmid) => `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`),
    };
  },
});
