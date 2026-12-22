import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson, withNcbiKey } from "../lib/http.js";

type ESearchResult = {
  esearchresult?: {
    count?: string;
    idlist?: string[];
  };
};

type ESummaryResult = {
  result?: Record<string, unknown> & { uids?: string[] };
};

export default defineTool({
  description:
    "Search PubMed with an NCBI query. Use for papers, reviews, and recent studies. Returns PMIDs, titles, journals, and dates.",
  effect: "read",
  inputSchema: z.object({
    query: z.string().min(1),
    retmax: z.number().int().min(1).max(20).optional(),
    sort: z.enum(["relevance", "pub_date"]).optional(),
  }),
  async execute({ query, retmax, sort }) {
    const searchUrl = withNcbiKey(
      new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"),
    );
    searchUrl.searchParams.set("db", "pubmed");
    searchUrl.searchParams.set("term", query);
    searchUrl.searchParams.set("retmax", String(retmax ?? 8));
    searchUrl.searchParams.set("retmode", "json");
    searchUrl.searchParams.set("sort", sort ?? "relevance");

    const search = (await fetchJson(searchUrl.toString())) as ESearchResult;
    const ids = search.esearchresult?.idlist ?? [];
    if (ids.length === 0) {
      return { query, count: Number(search.esearchresult?.count ?? 0), articles: [] };
    }

    const summaryUrl = withNcbiKey(
      new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi"),
    );
    summaryUrl.searchParams.set("db", "pubmed");
    summaryUrl.searchParams.set("id", ids.join(","));
    summaryUrl.searchParams.set("retmode", "json");

    const summary = (await fetchJson(summaryUrl.toString())) as ESummaryResult;
    const articles = ids.map((pmid) => {
      const row = (summary.result?.[pmid] ?? {}) as {
        title?: string;
        fulljournalname?: string;
        pubdate?: string;
        authors?: Array<{ name?: string }>;
      };
      return {
        pmid,
        title: row.title ?? "",
        journal: row.fulljournalname ?? "",
        pubdate: row.pubdate ?? "",
        authors: (row.authors ?? []).map((author) => author.name).filter(Boolean),
        url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
      };
    });

    return {
      query,
      count: Number(search.esearchresult?.count ?? articles.length),
      articles,
    };
  },
});
