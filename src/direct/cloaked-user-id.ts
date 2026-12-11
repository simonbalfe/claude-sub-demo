import { randomBytes, randomUUID } from "node:crypto";

export function cloakedUserId(): string {
  const userHash = randomBytes(32).toString("hex");
  const accountId = randomUUID().toLowerCase();
  const sessionId = randomUUID().toLowerCase();
  return `user_${userHash}_account_${accountId}_session_${sessionId}`;
}
