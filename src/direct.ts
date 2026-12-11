import { streamClaude } from "./direct/client";
import { subscriptionToken } from "./token";

const prompt = process.argv.slice(2).join(" ") || "Write a haiku about text editors.";

for await (const text of streamClaude([{ role: "user", content: prompt }], { token: subscriptionToken() })) {
  process.stdout.write(text);
}
process.stdout.write("\n");
