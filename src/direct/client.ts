import { claudeBillingHeader } from "./billing-header";
import { withCchAttestation } from "./cch";
import { cloakedUserId } from "./cloaked-user-id";
import { claudeAgentIdentity } from "./fingerprint";
import { claudeRequestHeaders } from "./headers";
import { serverSentEvents } from "./sse";
import type { ChatMessage } from "./wire";

export type DirectOptions = { token: string; model?: string; system?: string; maxTokens?: number };

export async function* streamClaude(messages: ChatMessage[], options: DirectOptions): AsyncGenerator<string> {
  const firstUser = messages.find((message) => message.role === "user")?.content ?? "";
  const turns: ChatMessage[] = options.system
    ? [
        { role: "user", content: `<system-reminder>\n${options.system}\n</system-reminder>` },
        { role: "assistant", content: "Understood." },
        ...messages,
      ]
    : messages;

  const body = {
    model: options.model ?? "claude-sonnet-5-5",
    messages: turns,
    system: [
      { type: "text", text: claudeBillingHeader(firstUser) },
      { type: "text", text: claudeAgentIdentity, cache_control: { type: "ephemeral" } },
    ],
    metadata: { user_id: cloakedUserId() },
    max_tokens: options.maxTokens ?? 4096,
    stream: true,
  };

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: claudeRequestHeaders(options.token),
    body: withCchAttestation(JSON.stringify(body)),
  });
  if (!response.ok || !response.body) {
    throw new Error(`Claude ${response.status}: ${await response.text()}`);
  }

  for await (const event of serverSentEvents(response.body)) {
    if (event.type === "error") throw new Error(event.error?.message ?? "stream error");
    if (event.type === "content_block_delta" && event.delta.type === "text_delta" && event.delta.text) {
      yield event.delta.text;
    }
  }
}
