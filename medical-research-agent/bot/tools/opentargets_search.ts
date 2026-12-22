import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { fetchJson } from "../lib/http.js";

export default defineTool({
  description:
    "Search Open Targets for a disease, target, or drug name. Returns entity IDs used for later target or indication research.",
  effect: "read",
  inputSchema: z.object({
    query: z.string().min(1),
    entity: z.enum(["disease", "target", "drug"]).optional(),
  }),
  async execute({ query, entity }) {
    const entityNames = entity ? [entity] : ["disease", "target", "drug"];
    const data = (await fetchJson(
      "https://api.platform.opentargets.org/api/v4/graphql",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `query Search($q: String!, $entities: [String!]) {
            search(queryString: $q, entityNames: $entities, page: { index: 0, size: 8 }) {
              hits { id name entity description }
            }
          }`,
          variables: { q: query, entities: entityNames },
        }),
      },
    )) as {
      data?: {
        search?: {
          hits?: Array<{
            id?: string;
            name?: string;
            entity?: string;
            description?: string;
          }>;
        };
      };
    };

    return {
      query,
      hits: data.data?.search?.hits ?? [],
    };
  },
});
