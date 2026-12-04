import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { authenticationOptions } from "@/lib/auth/webauthn";
import { emailSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(async (request: NextRequest) => {
  const { email } = emailSchema.parse(await request.json());
  return NextResponse.json(await authenticationOptions(email, request));
});
