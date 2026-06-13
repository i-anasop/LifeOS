import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { destroySession, requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

/** DELETE /api/account — hard delete, cascading (docs/ARCHITECTURE.md). */
export const DELETE = withErrorHandling(async () => {
  const user = await requireUser();
  await getRepo().deleteUser(user.id);
  destroySession();
  return NextResponse.json({ deleted: true });
});
