import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { verifyAuthentication } from "@/lib/auth/webauthn";
import { rememberVisit } from "@/lib/presence";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  email: z.string().email(),
  response: z.any(),
});

export const POST = withErrorHandling(async (request: NextRequest) => {
  const { email, response } = bodySchema.parse(await request.json());
  const user = await verifyAuthentication(email, response, request);
  await createSession(user.id);
  await rememberVisit(user.id, request, false);
  return NextResponse.json({ user });
});
