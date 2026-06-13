import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { destroySession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(async () => {
  destroySession();
  return NextResponse.json({ ok: true });
});
