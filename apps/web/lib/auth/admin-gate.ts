/**
 * Private admin gate. Access is a signed cookie proved by ADMIN_KEY.
 * This module must not log the key, the attempt, or the request URL.
 */

export const ADMIN_COOKIE = "sahar_admin";
const MAX_AGE_SEC = 7 * 24 * 60 * 60;
const FAIL_WINDOW_MS = 10 * 60 * 1000;

type FailState = { count: number; windowStart: number };

const failures = new Map<string, FailState>();

function bytesToBase64Url(bytes: Uint8Array): string {
  let raw = "";
  for (const byte of bytes) raw += String.fromCharCode(byte);
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    const raw = atob(padded);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return new Uint8Array(digest);
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

/** Constant-time compare of SHA-256 digests. Empty or unset secrets never match. */
export async function adminKeysMatch(given: string): Promise<boolean> {
  const secret = process.env.ADMIN_KEY;
  if (!secret || !given) return false;
  const [left, right] = await Promise.all([sha256(secret), sha256(given)]);
  return sameBytes(left, right);
}

async function hmacKey(): Promise<CryptoKey | null> {
  const secret = process.env.ADMIN_KEY;
  if (!secret) return null;
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signAdminCookie(now = Date.now()): Promise<string | null> {
  const key = await hmacKey();
  if (!key) return null;
  const exp = now + MAX_AGE_SEC * 1000;
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ v: 1, exp })));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
  return `${payload}.${bytesToBase64Url(sig)}`;
}

export async function adminCookieValid(token: string | undefined | null, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const key = await hmacKey();
  if (!key) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = base64UrlToBytes(token.slice(dot + 1));
  if (!sig) return false;
  const signature = sig.buffer.slice(
    sig.byteOffset,
    sig.byteOffset + sig.byteLength,
  ) as ArrayBuffer;
  const ok = await crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    new TextEncoder().encode(payload),
  );
  if (!ok) return false;
  const raw = base64UrlToBytes(payload);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(raw)) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp > now;
  } catch {
    return false;
  }
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: MAX_AGE_SEC,
  };
}

export function noteAdminFailure(ip: string): number {
  const now = Date.now();
  const current = failures.get(ip);
  if (!current || now - current.windowStart > FAIL_WINDOW_MS) {
    failures.set(ip, { count: 1, windowStart: now });
    return 1;
  }
  current.count += 1;
  return current.count;
}

export function adminFailureDelay(count: number): number {
  return Math.min(4000, 350 * Math.max(1, count));
}

export function clientIp(header: string | null): string {
  const first = header?.split(",")[0]?.trim();
  return first || "unknown";
}
