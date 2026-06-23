import "server-only";
import crypto from "node:crypto";

/**
 * Server-only secret encryption for BYOK keys and connector credentials.
 * AES-256-GCM with a 32-byte key from ORIGYN_ENCRYPTION_KEY (base64). The key
 * NEVER leaves the server, plaintext is never persisted, and secrets are never
 * logged. Encrypted payload format: "v1.<iv>.<tag>.<ciphertext>" (base64 parts).
 */
const ALGO = "aes-256-gcm";

function getKey(): Buffer | null {
  const raw = process.env.ORIGYN_ENCRYPTION_KEY;
  if (!raw) return null;
  try {
    const key = Buffer.from(raw, "base64");
    return key.length === 32 ? key : null;
  } catch {
    return null;
  }
}

/** True once a valid encryption key is configured. Surfaced as an honest
 *  "Needs setup" state in the UI when false — we never store secrets without it. */
export function secretsConfigured(): boolean {
  return getKey() !== null;
}

export function encryptSecret(plaintext: string): string {
  const key = getKey();
  if (!key) throw new Error("encryption key not configured");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64"),
    tag.toString("base64"),
    enc.toString("base64"),
  ].join(".");
}

export function decryptSecret(payload: string): string {
  const key = getKey();
  if (!key) throw new Error("encryption key not configured");
  const [v, ivB, tagB, dataB] = payload.split(".");
  if (v !== "v1" || !ivB || !tagB || !dataB) throw new Error("malformed secret");
  const decipher = crypto.createDecipheriv(ALGO, key, Buffer.from(ivB, "base64"));
  decipher.setAuthTag(Buffer.from(tagB, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

/** Display-safe mask, e.g. "sk-••••••••a1b2". Keeps a short prefix + last 4 so
 *  users can recognise a key without ever revealing it. Stored at save time. */
export function maskSecret(secret: string): string {
  const s = secret.trim();
  if (s.length <= 8) return "••••••••";
  return `${s.slice(0, 3)}••••••••${s.slice(-4)}`;
}
