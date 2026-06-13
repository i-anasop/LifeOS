/**
 * Client-side E2EE — docs/ARCHITECTURE.md privacy stack.
 * AES-256-GCM via Web Crypto; key derived from the user's passphrase with
 * Argon2id (hash-wasm). The derived key NEVER leaves the device.
 * Ciphertext layout: [12-byte IV][ciphertext+16-byte GCM tag], base64.
 */
import { argon2id } from "hash-wasm";

const IV_LENGTH = 12;

export function generateSaltB64(): string {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return bytesToBase64(salt);
}

/** Derive a non-extractable-use AES-256-GCM key from passphrase + salt. */
export async function deriveKey(
  passphrase: string,
  saltB64: string,
): Promise<CryptoKey> {
  const rawKey = await argon2id({
    password: passphrase,
    salt: base64ToBytes(saltB64),
    parallelism: 1,
    iterations: 3,
    memorySize: 65536, // 64 MiB
    hashLength: 32,
    outputType: "binary",
  });
  return importRawKey(rawKey);
}

export async function importRawKey(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    raw.slice().buffer as ArrayBuffer,
    { name: "AES-GCM" },
    true,
    ["encrypt", "decrypt"],
  );
}

export async function exportRawKeyB64(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey("raw", key);
  return bytesToBase64(new Uint8Array(raw));
}

export async function encryptText(
  key: CryptoKey,
  plaintext: string,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(plaintext),
  );
  const out = new Uint8Array(IV_LENGTH + ciphertext.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(ciphertext), IV_LENGTH);
  return bytesToBase64(out);
}

export async function decryptText(
  key: CryptoKey,
  payloadB64: string,
): Promise<string> {
  const payload = base64ToBytes(payloadB64);
  const iv = payload.slice(0, IV_LENGTH);
  const ciphertext = payload.slice(IV_LENGTH);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext,
  );
  return new TextDecoder().decode(plaintext);
}

/** Human-friendly recovery key (shown once at setup — docs/ROADMAP.md risk table). */
export function formatRecoveryKey(rawB64: string): string {
  const hex = Array.from(base64ToBytes(rawB64))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return hex.match(/.{1,4}/g)!.join("-");
}

/** Re-import the encryption key from a recovery key (the inverse of
 *  formatRecoveryKey) — lets a user unlock notes without the passphrase. */
export async function importRecoveryKey(formatted: string): Promise<CryptoKey> {
  const hex = formatted.replace(/[^0-9a-fA-F]/g, "").toLowerCase();
  if (hex.length !== 64) {
    throw new Error("Recovery key must be 64 hex characters (32 bytes)");
  }
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return importRawKey(bytes);
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
