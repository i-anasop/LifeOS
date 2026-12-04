import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { profileSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** PUT /api/profile — update display name, emoji avatar, timezone. */
export const PUT = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const patch = profileSchema.parse(await request.json());
  const updated = await getRepo().updateProfile(user.id, {
    ...("displayName" in patch ? { displayName: patch.displayName ?? null } : {}),
    ...("avatar" in patch ? { avatar: patch.avatar ?? null } : {}),
    ...(patch.timezone ? { timezone: patch.timezone } : {}),
  });
  return NextResponse.json({ user: updated });
});
