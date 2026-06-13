import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { getSessionUser } from "@/lib/auth/session";
import { isMockMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = withErrorHandling(async () => {
  const user = await getSessionUser();
  return NextResponse.json({ user, mockMode: isMockMode() });
});
