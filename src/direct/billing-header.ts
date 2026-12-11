import { createHash } from "node:crypto";
import { claudeCodeVersion } from "./fingerprint";

export const billingHeaderPrefix = "x-anthropic-billing-header:";

export const cchPlaceholder = "cch=00000";

export function claudeBillingHeader(firstUserText: string): string {
  const sample = [4, 7, 20].map((position) => firstUserText[position] ?? "0").join("");
  const versionSuffix = createHash("sha256")
    .update(`59cf53e54c78${sample}${claudeCodeVersion}`)
    .digest("hex")
    .slice(0, 3);
  return `${billingHeaderPrefix} cc_version=${claudeCodeVersion}.${versionSuffix}; cc_entrypoint=claude-desktop; ${cchPlaceholder};`;
}
