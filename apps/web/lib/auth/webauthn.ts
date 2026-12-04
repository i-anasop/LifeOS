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

/** Name shown in the system passkey sheet. The relying party id is unchanged. */
function passkeyDisplayName(): string {
  const configured = process.env.WEBAUTHN_RP_NAME;
  if (!configured || configured === "LifeOS" || configured === "Safar" || configured === "Sahar") {
    return "Sahar";
  }
  return configured;
}

export function rpConfig() {
  return {
    rpID: process.env.WEBAUTHN_RP_ID ?? "localhost",
    rpName: passkeyDisplayName(),
    origin: process.env.WEBAUTHN_ORIGIN ?? "http://localhost:3000",
  };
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
) {
  const { rpID, rpName } = rpConfig();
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
) {
  const stored = await consumeChallenge();
  if (!stored || stored.email !== email) {
    throw new Error("Challenge expired — try again");
  }
  const { rpID, origin } = rpConfig();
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

export async function authenticationOptions(email: string) {
  const repo = getRepo();
  const user = await repo.getUserByEmail(email);
  if (!user) throw Object.assign(new Error("No account found"), { status: 404 });

  const credentials = await repo.getCredentialsForUser(user.id);
  if (credentials.length === 0) {
    throw Object.assign(new Error("No passkeys registered"), { status: 404 });
  }

  const { rpID } = rpConfig();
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

  const { rpID, origin } = rpConfig();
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
