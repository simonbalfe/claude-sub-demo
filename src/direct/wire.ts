export type ChatMessage = { role: "user" | "assistant"; content: string };

export type WireStreamEvent =
  | { type: "message_start" }
  | { type: "content_block_start"; index: number }
  | { type: "content_block_delta"; index: number; delta: { type: string; text?: string } }
  | { type: "content_block_stop"; index: number }
  | { type: "message_delta"; delta?: { stop_reason?: string | null } }
  | { type: "message_stop" }
  | { type: "error"; error?: { message?: string } };
