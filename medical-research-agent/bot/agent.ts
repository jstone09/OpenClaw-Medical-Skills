import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  name: "Medical Research Agent",
  description:
    "Evidence-based medical research assistant that uses the OpenClaw medical skill library and public biomedical databases.",
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
  hosting: {
    egressDomains: [
      "eutils.ncbi.nlm.nih.gov",
      "pubmed.ncbi.nlm.nih.gov",
      "clinicaltrials.gov",
      "api.fda.gov",
      "www.ebi.ac.uk",
      "api.platform.opentargets.org",
    ],
    secretNames: ["NCBI_API_KEY", "NCBI_EMAIL", "FDA_API_KEY"],
  },
});
