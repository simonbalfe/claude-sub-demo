import type { WireStreamEvent } from "./wire";

export async function* serverSentEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<WireStreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });

    let newline = buffer.indexOf("\n");
    while (newline >= 0) {
      const line = buffer.slice(0, newline).replace(/\r$/, "");
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      let event: WireStreamEvent;
      try {
        event = JSON.parse(data);
      } catch {
        continue;
      }
      yield event;
    }
  }
}
