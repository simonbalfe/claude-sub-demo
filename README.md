# claude-sub-demo

Two ways for a web app to use a Claude Pro or Max subscription instead of an API key, side by side.

| Method | File | How it works |
| --- | --- | --- |
| Direct API call | `src/direct/client.ts` | Plain `fetch` to `/v1/messages` with the subscription OAuth token, sent with the headers and request shape Claude Code uses. No SDK, no container. |
| Agent SDK | `src/sdk.ts` | `query()` from `@anthropic-ai/claude-agent-sdk`, which runs Claude Code underneath and picks up `CLAUDE_CODE_OAUTH_TOKEN`. |

## Run

```sh
claude setup-token
export CLAUDE_CODE_OAUTH_TOKEN=...
bun install
bun run direct "Write a haiku about editors"
bun run sdk "Write a haiku about editors"
bun run server
```

`bun run server` opens a small page at http://localhost:3000 with a prompt box and a switch between the two methods; both stream back plain text from `POST /api/direct` and `POST /api/sdk`.

## Caveats

- Subscription use is meant for personal use. Anything shared or shipped to other people should use an API key.
- The direct method mimics the Claude Code client. Anthropic can change or block this at any time, and it can put the account at risk. The Agent SDK method is the sturdier of the two.
- `src/direct/` is adapted from pi-sub-anthropic (MIT, see `src/direct/LICENSE`).
