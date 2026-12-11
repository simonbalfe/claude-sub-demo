import { query } from "@anthropic-ai/claude-agent-sdk";
import { subscriptionToken } from "./token";

subscriptionToken();
const prompt = process.argv.slice(2).join(" ") || "Write a haiku about text editors.";

for await (const message of query({ prompt, options: { tools: [], maxTurns: 1, settingSources: [] } })) {
  if (message.type === "result") {
    console.log(message.subtype === "success" ? message.result : `Failed: ${message.subtype}`);
  }
}
