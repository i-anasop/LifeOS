import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { registrationOptions } from "@/lib/auth/webauthn";
import { getRepo } from "@/lib/db";
import { emailSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(async (request: NextRequest) => {
  const { email } = emailSchema.parse(await request.json());
  const existing = await getRepo().getUserByEmail(email);
  if (existing) {
    throw Object.assign(new Error("Account already exists — sign in instead"), {
      status: 409,
    });
  }
  return NextResponse.json(await registrationOptions(email, [], request));
});
