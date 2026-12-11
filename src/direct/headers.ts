import { randomUUID } from "node:crypto";
import { claudeBetaHeader } from "./betas";
import { coworkUserAgent } from "./fingerprint";
import { stainlessHeaders } from "./stainless-headers";

export function claudeRequestHeaders(accessToken: string): Record<string, string> {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "User-Agent": coworkUserAgent,
    ...stainlessHeaders,
    "anthropic-beta": claudeBetaHeader(false),
    "anthropic-dangerous-direct-browser-access": "true",
    "anthropic-version": "2023-06-01",
    Authorization: `Bearer ${accessToken}`,
    "x-app": "cli",
    "x-client-request-id": randomUUID(),
    Connection: "keep-alive",
    "Accept-Encoding": "gzip, deflate, br",
  };
}
