export function subscriptionToken(): string {
  const token = process.env.CLAUDE_CODE_OAUTH_TOKEN;
  if (!token) {
    console.error("Set CLAUDE_CODE_OAUTH_TOKEN. Create one with: claude setup-token");
    process.exit(1);
  }
  return token;
}
