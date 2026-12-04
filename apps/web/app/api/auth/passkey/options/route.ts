import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { registrationOptions } from "@/lib/auth/webauthn";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Add a passkey to the signed-in account. Never creates a second user. */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const existing = await getRepo().getCredentialsForUser(user.id);
  const options = await registrationOptions(user.email, existing, request);
  return NextResponse.json(options);
});
