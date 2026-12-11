const prime1 = 0x9e3779b185ebca87n;
const prime2 = 0xc2b2ae3d27d4eb4fn;
const prime3 = 0x165667b19e3779f9n;
const prime4 = 0x85ebca77c2b2ae63n;
const prime5 = 0x27d4eb2f165667c5n;
const mask = 0xffffffffffffffffn;

const u64 = (value: bigint) => value & mask;
const rotateLeft = (value: bigint, bits: bigint) => u64((value << bits) | (value >> (64n - bits)));

function round(accumulator: bigint, input: bigint): bigint {
  return u64(rotateLeft(u64(accumulator + u64(input * prime2)), 31n) * prime1);
}

function mergeRound(accumulator: bigint, value: bigint): bigint {
  return u64(u64(u64(accumulator ^ round(0n, value)) * prime1) + prime4);
}

function avalanche(hash: bigint): bigint {
  let mixed = u64(hash ^ (hash >> 33n));
  mixed = u64(mixed * prime2);
  mixed = u64(mixed ^ (mixed >> 29n));
  mixed = u64(mixed * prime3);
  return u64(mixed ^ (mixed >> 32n));
}

export function xxHash64(input: Uint8Array, seed: bigint): bigint {
  const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
  const length = input.length;
  let offset = 0;
  let hash: bigint;

  if (length >= 32) {
    let lane1 = u64(seed + prime1 + prime2);
    let lane2 = u64(seed + prime2);
    let lane3 = u64(seed);
    let lane4 = u64(seed - prime1);
    const limit = length - 32;
    do {
      lane1 = round(lane1, view.getBigUint64(offset, true));
      lane2 = round(lane2, view.getBigUint64(offset + 8, true));
      lane3 = round(lane3, view.getBigUint64(offset + 16, true));
      lane4 = round(lane4, view.getBigUint64(offset + 24, true));
      offset += 32;
    } while (offset <= limit);

    hash = u64(rotateLeft(lane1, 1n) + rotateLeft(lane2, 7n) + rotateLeft(lane3, 12n) + rotateLeft(lane4, 18n));
    hash = mergeRound(hash, lane1);
    hash = mergeRound(hash, lane2);
    hash = mergeRound(hash, lane3);
    hash = mergeRound(hash, lane4);
  } else {
    hash = u64(seed + prime5);
  }

  hash = u64(hash + BigInt(length));

  while (offset + 8 <= length) {
    hash = u64(rotateLeft(u64(hash ^ round(0n, view.getBigUint64(offset, true))), 27n) * prime1 + prime4);
    offset += 8;
  }
  if (offset + 4 <= length) {
    hash = u64(rotateLeft(u64(hash ^ u64(BigInt(view.getUint32(offset, true)) * prime1)), 23n) * prime2 + prime3);
    offset += 4;
  }
  while (offset < length) {
    hash = u64(rotateLeft(u64(hash ^ u64(BigInt(view.getUint8(offset)) * prime5)), 11n) * prime1);
    offset += 1;
  }

  return avalanche(hash);
}
