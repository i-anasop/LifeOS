/**
 * Passkey (WebAuthn) flows — docs/ARCHITECTURE.md: passwordless auth,
 * no password database. Challenges ride in a short-lived signed cookie.
 */
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/types";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getRepo } from "@/lib/db";

const CHALLENGE_COOKIE = "lifeos_webauthn_challenge";

/**
 * Hosts that are public suffixes. A passkey RP ID cannot be one of these,
 * and cannot be shared across sibling sites (mysahar.vercel.app is not a
 * child of lifeos-diary.vercel.app).
 */
const PUBLIC_SUFFIXES = new Set([
  "vercel.app",
  "netlify.app",
  "github.io",
  "pages.dev",
  "fly.dev",
  "herokuapp.com",
]);

export interface RelyingParty {
  rpID: string;
  origin: string;
}

export interface HeaderSource {
  headers: { get(name: string): string | null };
}

/** Name shown in the system passkey sheet. The relying party id follows the host. */
function passkeyDisplayName(): string {
  const configured = process.env.WEBAUTHN_RP_NAME;
  if (!configured || configured === "LifeOS" || configured === "Safar" || configured === "Sahar") {
    return "Sahar";
  }
  return configured;
}

/**
 * Pick an RP ID the browser will accept for this request.
 * The configured id is used when it actually covers the host, so a passkey
 * created on lifeos-diary.vercel.app still works there. On any other host,
 * including mysahar.vercel.app, the host itself is the RP ID. Stored
 * credential rows are not read or changed here.
 */
export function resolveRelyingParty(input: {
  envRpID?: string | null;
  envOrigin?: string | null;
  hostHeader?: string | null;
  forwardedHost?: string | null;
  forwardedProto?: string | null;
}): RelyingParty {
  const envRpID = (input.envRpID || "localhost").trim().toLowerCase();
  const envOrigin = (input.envOrigin || "http://localhost:3000").trim();

  const rawHost = (input.forwardedHost || input.hostHeader || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const hostname = rawHost.split(":")[0];
  if (!isUsableHostname(hostname)) {
    return { rpID: envRpID, origin: envOrigin };
  }

  const protoHeader = (input.forwardedProto || "").split(",")[0].trim().toLowerCase();
  const proto =
    protoHeader === "http" || protoHeader === "https"
      ? protoHeader
      : hostname === "localhost"
        ? "http"
        : "https";
  const origin = `${proto}://${rawHost}`;

  if (hostname === "localhost") {
    return { rpID: "localhost", origin };
  }
  if (rpIdCoversHost(envRpID, hostname)) {
    return { rpID: envRpID, origin };
  }
  return { rpID: hostname, origin };
}

function isUsableHostname(hostname: string): boolean {
  if (hostname === "localhost") return true;
  if (!hostname || hostname.includes(":") || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    return false;
  }
  return (
    /^[a-z0-9.-]+$/.test(hostname) &&
    hostname.includes(".") &&
    !hostname.startsWith(".") &&
    !hostname.endsWith(".")
  );
}

function rpIdCoversHost(rpID: string, hostname: string): boolean {
  if (rpID === hostname) return true;
  if (!rpID || PUBLIC_SUFFIXES.has(rpID)) return false;
  return hostname.endsWith(`.${rpID}`);
}

export function rpConfig(source?: HeaderSource) {
  const resolved = resolveRelyingParty({
    envRpID: process.env.WEBAUTHN_RP_ID,
    envOrigin: process.env.WEBAUTHN_ORIGIN,
    hostHeader: source?.headers.get("host"),
    forwardedHost: source?.headers.get("x-forwarded-host"),
    forwardedProto: source?.headers.get("x-forwarded-proto"),
  });
  return { ...resolved, rpName: passkeyDisplayName() };
}

function challengeSecret(): Uint8Array {
  return new TextEncoder().encode(
    process.env.SESSION_SECRET ?? "lifeos-dev-session-secret",
  );
}

async function storeChallenge(challenge: string, email: string) {
  const token = await new SignJWT({ challenge, email })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("5m")
    .sign(challengeSecret());
  cookies().set(CHALLENGE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 300,
  });
}

export async function consumeChallenge(): Promise<{
  challenge: string;
  email: string;
} | null> {
  const token = cookies().get(CHALLENGE_COOKIE)?.value;
  cookies().delete(CHALLENGE_COOKIE);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, challengeSecret());
    return { challenge: payload.challenge as string, email: payload.email as string };
  } catch {
    return null;
  }
}

export async function registrationOptions(
  email: string,
  exclude: { id: string }[] = [],
  source?: HeaderSource,
) {
  const { rpID, rpName } = rpConfig(source);
  const options = await generateRegistrationOptions({
    rpID,
    rpName,
    userName: email,
    attestationType: "none",
    excludeCredentials: exclude.map((credential) => ({ id: credential.id })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
  });
  await storeChallenge(options.challenge, email);
  return options;
}

export async function verifyRegistration(
  email: string,
  response: RegistrationResponseJSON,
  source?: HeaderSource,
) {
  const stored = await consumeChallenge();
  if (!stored || stored.email !== email) {
    throw new Error("Challenge expired — try again");
  }
  const { rpID, origin } = rpConfig(source);
  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: stored.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
  });
  if (!verification.verified || !verification.registrationInfo) {
    throw new Error("Passkey verification failed");
  }
  return verification.registrationInfo;
}

export async function authenticationOptions(email: string, source?: HeaderSource) {
  const repo = getRepo();
  const user = await repo.getUserByEmail(email);
  if (!user) throw Object.assign(new Error("No account found"), { status: 404 });

  const credentials = await repo.getCredentialsForUser(user.id);
  if (credentials.length === 0) {
    throw Object.assign(new Error("No passkeys registered"), { status: 404 });
  }

  const { rpID } = rpConfig(source);
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "preferred",
    allowCredentials: credentials.map((c) => ({
      id: c.id,
      transports: c.transports
        ? (JSON.parse(c.transports) as AuthenticatorTransport[])
        : undefined,
    })),
  });
  await storeChallenge(options.challenge, email);
  return options;
}

export async function verifyAuthentication(
  email: string,
  response: AuthenticationResponseJSON,
  source?: HeaderSource,
) {
  const stored = await consumeChallenge();
  if (!stored || stored.email !== email) {
    throw new Error("Challenge expired — try again");
  }
  const repo = getRepo();
  const user = await repo.getUserByEmail(email);
  if (!user) throw new Error("No account found");

  const credential = await repo.getCredential(response.id);
  if (!credential || credential.userId !== user.id) {
    throw new Error("Unknown passkey");
  }

  const { rpID, origin } = rpConfig(source);
  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: stored.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    credential: {
      id: credential.id,
      publicKey: new Uint8Array(credential.publicKey),
      counter: credential.counter,
    },
  });
  if (!verification.verified) throw new Error("Passkey verification failed");

  await repo.updateCredentialCounter(
    credential.id,
    verification.authenticationInfo.newCounter,
  );
  return user;
}

type AuthenticatorTransport =
  | "ble"
  | "cable"
  | "hybrid"
  | "internal"
  | "nfc"
  | "smart-card"
  | "usb";
