import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { verifyRegistration } from "@/lib/auth/webauthn";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

const bodySchema = z.object({ response: z.any() });

/**
 * Attach one more passkey to the current user. Does not create a user,
 * rotate the encryption salt, or touch entries.
 */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const { response } = bodySchema.parse(await request.json());
  const info = await verifyRegistration(user.email, response, request);
  const repo = getRepo();
  const already = await repo.getCredential(info.credential.id);
  if (already) {
    throw Object.assign(new Error("That passkey is already on this account"), {
      status: 409,
    });
  }
  await repo.saveCredential({
    id: info.credential.id,
    userId: user.id,
    publicKey: Buffer.from(info.credential.publicKey),
    counter: info.credential.counter,
    transports: info.credential.transports
      ? JSON.stringify(info.credential.transports)
      : null,
  });
  return NextResponse.json({ ok: true });
});
