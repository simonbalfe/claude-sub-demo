const claudeAgentBetas = [
  "claude-code-20250219",
  "interleaved-thinking-2025-05-14",
  "thinking-token-count-2026-05-13",
  "context-management-2025-06-27",
  "prompt-caching-scope-2026-01-05",
  "mid-conversation-system-2026-04-07",
  "advanced-tool-use-2025-11-20",
];

export function claudeBetaHeader(thinking: boolean): string {
  return [...claudeAgentBetas, ...(thinking ? ["effort-2025-11-24"] : []), "fallback-credit-2026-06-01"].join(",");
}
