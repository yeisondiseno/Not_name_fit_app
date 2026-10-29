/**
 * Canonical JSON + SHA-256 for plan parity with the Python twin.
 * Format: sorted object keys, no extra whitespace, UTF-8 (ensure_ascii=False).
 * Agent 14 must use: json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
 */

const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      const nested = record[key];
      if (nested === undefined) {
        continue;
      }
      sorted[key] = sortKeys(nested);
    }
    return sorted;
  }
  return value;
};

export const canonicalJson = (value: unknown): string => JSON.stringify(sortKeys(value));

const hexFromBytes = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const sha256Node = (canonical: string): string | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const nodeCrypto = require("crypto") as { createHash?: (alg: string) => { update: (s: string, enc: string) => { digest: (enc: string) => string } } };
    if (!nodeCrypto.createHash) {
      return null;
    }
    return nodeCrypto.createHash("sha256").update(canonical, "utf8").digest("hex");
  } catch {
    return null;
  }
};

/** Sync SHA-256 hex. Uses Node crypto in tests; throws in runtimes without it — use sha256HexAsync. */
export const sha256Hex = (canonical: string): string => {
  const hashed = sha256Node(canonical);
  if (hashed) {
    return hashed;
  }
  throw new Error("sha256Hex requires Node crypto; call sha256HexAsync on device");
};

export const sha256HexAsync = async (canonical: string): Promise<string> => {
  const hashed = sha256Node(canonical);
  if (hashed) {
    return hashed;
  }
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(canonical);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return hexFromBytes(new Uint8Array(digest));
  }
  const Crypto = await import("expo-crypto");
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, canonical);
};

export const hashValue = (value: unknown): string => sha256Hex(canonicalJson(value));

export const hashValueAsync = async (value: unknown): Promise<string> =>
  sha256HexAsync(canonicalJson(value));
