import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["skills"],
  description: "A disease overview loads a matching medical skill from the catalog.",
  async test(t) {
    await t.send(
      "Give a short research overview of myasthenia gravis. Use the medical skill library.",
    );
    t.succeeded();
    t.calledTool("list_medical_skills");
    t.calledTool("read_medical_skill");
  },
});
