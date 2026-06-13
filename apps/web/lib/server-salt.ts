import { randomBytes } from "node:crypto";

/** Per-user salt for client-side Argon2id key derivation (stored, not secret). */
export function generateSaltB64(): string {
  return randomBytes(16).toString("base64");
}
