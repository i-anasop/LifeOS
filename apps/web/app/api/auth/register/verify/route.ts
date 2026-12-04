import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { verifyRegistration } from "@/lib/auth/webauthn";
import { getRepo } from "@/lib/db";
import { rememberVisit } from "@/lib/presence";
import { generateSaltB64 } from "@/lib/server-salt";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  email: z.string().email(),
  timezone: z.string().min(1).max(64).default("Asia/Karachi"),
  response: z.any(),
});

export const POST = withErrorHandling(async (request: NextRequest) => {
  const { email, timezone, response } = bodySchema.parse(await request.json());

  const info = await verifyRegistration(email, response, request);

  const repo = getRepo();
  const user = await repo.createUser(email, generateSaltB64(), timezone);
  await repo.saveCredential({
    id: info.credential.id,
    userId: user.id,
    publicKey: Buffer.from(info.credential.publicKey),
    counter: info.credential.counter,
    transports: info.credential.transports
      ? JSON.stringify(info.credential.transports)
      : null,
  });

  await createSession(user.id);
  await rememberVisit(user.id, request, true);
  return NextResponse.json({ user });
});
