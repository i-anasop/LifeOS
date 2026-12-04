import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { feedbackSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const { message, page } = feedbackSchema.parse(await request.json());
  await getRepo().createFeedback(user.id, message, page ?? null);
  return NextResponse.json({ ok: true });
});
