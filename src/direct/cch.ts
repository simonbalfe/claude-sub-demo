import { Buffer } from "node:buffer";
import { billingHeaderPrefix, cchPlaceholder } from "./billing-header";
import { xxHash64 } from "./xxhash64";

const cchSeed = 0x4d659218e32a3268n;
const encoder = new TextEncoder();
const placeholderBytes = encoder.encode(cchPlaceholder);
const billingSystemMarker = encoder.encode(`"system":[{"type":"text","text":"${billingHeaderPrefix}`);
const searchWindow = 150;
const digitsOffset = "cch=".length;

export function withCchAttestation(serializedBody: string): string | Uint8Array<ArrayBuffer> {
  const body = new Uint8Array(Buffer.byteLength(serializedBody));
  encoder.encodeInto(serializedBody, body);
  const bytes = Buffer.from(body.buffer);

  const markerIndex = bytes.indexOf(billingSystemMarker);
  if (markerIndex === -1) return serializedBody;

  const searchFrom = markerIndex + billingSystemMarker.length;
  const placeholderIndex = bytes.indexOf(placeholderBytes, searchFrom);
  if (placeholderIndex === -1 || placeholderIndex - searchFrom > searchWindow) return serializedBody;

  const cch = (xxHash64(body, cchSeed) & 0xfffffn).toString(16).padStart(5, "0");
  for (let digit = 0; digit < cch.length; digit++) {
    body[placeholderIndex + digitsOffset + digit] = cch.charCodeAt(digit);
  }
  return body;
}
