import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { createSession } from "@/lib/auth/session";
import { DEMO_USER_ID, getRepo, isMockMode } from "@/lib/db";

export const dynamic = "force-dynamic";

/** POST /api/auth/demo — instant demo session. Mock mode only. */
export const POST = withErrorHandling(async () => {
  if (!isMockMode()) {
    throw Object.assign(new Error("Demo mode is disabled"), { status: 403 });
  }
  const user = await getRepo().getUserById(DEMO_USER_ID);
  await createSession(DEMO_USER_ID);
  return NextResponse.json({ user });
});
