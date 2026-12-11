import { query } from "@anthropic-ai/claude-agent-sdk";
import { streamClaude } from "./direct/client";
import { subscriptionToken } from "./token";

const token = subscriptionToken();
const encoder = new TextEncoder();

async function* viaSdk(prompt: string): AsyncGenerator<string> {
  for await (const message of query({ prompt, options: { tools: [], maxTurns: 1, settingSources: [] } })) {
    if (message.type === "result" && message.subtype === "success") yield message.result;
  }
}

function textStream(chunks: AsyncGenerator<string>): Response {
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      } catch (error) {
        controller.enqueue(encoder.encode(`\n[error] ${error instanceof Error ? error.message : String(error)}`));
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

const page = `<!doctype html>
<meta charset="utf-8">
<title>Claude subscription demo</title>
<style>body{font:16px system-ui;max-width:720px;margin:40px auto;padding:0 16px}textarea{width:100%;height:120px;font:inherit}pre{white-space:pre-wrap;background:#f4f4f5;padding:12px;border-radius:6px;min-height:80px}</style>
<h1>Claude subscription demo</h1>
<textarea id="input">Rewrite this sentence to be clearer: the thing we did was good mostly.</textarea>
<p><label><input type="radio" name="mode" value="direct" checked> Direct API call</label>
<label><input type="radio" name="mode" value="sdk"> Agent SDK</label>
<button id="send">Send</button></p>
<pre id="out"></pre>
<script>
const $ = (id) => document.getElementById(id);
$("send").onclick = async () => {
  const out = $("out");
  out.textContent = "";
  const mode = document.querySelector("input[name=mode]:checked").value;
  const response = await fetch("/api/" + mode, { method: "POST", body: $("input").value });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out.textContent += decoder.decode(value, { stream: true });
  }
};
</script>`;

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const prompt = request.method === "POST" ? (await request.text()).trim() : "";
    if (request.method === "POST" && !prompt) return new Response("Type a prompt first.", { status: 400 });
    if (request.method === "POST" && pathname === "/api/direct") {
      return textStream(streamClaude([{ role: "user", content: prompt }], { token }));
    }
    if (request.method === "POST" && pathname === "/api/sdk") {
      return textStream(viaSdk(prompt));
    }
    return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  },
});

console.log(`Open ${server.url}`);
