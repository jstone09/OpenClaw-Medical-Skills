import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "A literature question searches PubMed and returns a PMID.",
  async test(t) {
    await t.send(
      "Find 3 PubMed papers on myasthenia gravis treatment. Include PMIDs.",
    );
    t.succeeded();
    t.calledTool("pubmed_search");
    t.check(t.reply, includes(/PMID|pubmed\.ncbi\.nlm\.nih\.gov/i));
  },
});
