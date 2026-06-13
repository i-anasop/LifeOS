/**
 * Server-side at-rest encryption for AI-GENERATED content only
 * (ai_insights.content, ai_memory_summaries.summary_text, ai_user_profile).
 *
 * Two-key model per the hybrid privacy architecture (docs/ARCHITECTURE.md):
 * - User notes are E2EE with a client-held key (lib/encryption/client.ts);
 *   the server can never read them.
 * - AI outputs are produced server-side, so they are encrypted with a
 *   per-user data key derived via HKDF from SERVER_ENCRYPTION_MASTER_KEY.
 *   Decrypted content exists only in memory for the active request.
 *
 * Ciphertext layout (BYTEA): [12-byte IV][16-byte GCM tag][ciphertext]
 */
import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";

const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function masterKey(): Buffer {
  const b64 = process.env.SERVER_ENCRYPTION_MASTER_KEY;
  if (b64) {
    const key = Buffer.from(b64, "base64");
    if (key.length !== 32) {
      throw new Error(
        "SERVER_ENCRYPTION_MASTER_KEY must be 32 bytes, base64-encoded",
      );
    }
    return key;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SERVER_ENCRYPTION_MASTER_KEY is required in production");
  }
  // Deterministic dev-only key so mock mode works out of the box
  return Buffer.alloc(32, "lifeos-dev-key-do-not-use-in-prod");
}

function userDataKey(userId: string): Buffer {
  return Buffer.from(
    hkdfSync("sha256", masterKey(), Buffer.alloc(0), `lifeos:user:${userId}`, 32),
  );
}

export function encryptForUser(userId: string, plaintext: string): Buffer {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", userDataKey(userId), iv);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
}

export function decryptForUser(userId: string, payload: Buffer): string {
  const iv = payload.subarray(0, IV_LENGTH);
  const tag = payload.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = payload.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = createDecipheriv("aes-256-gcm", userDataKey(userId), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
    "utf8",
  );
}
