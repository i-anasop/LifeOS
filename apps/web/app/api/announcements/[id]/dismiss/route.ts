import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(
  async (_request: Request, context: { params: { id: string } }) => {
    const user = await requireUser();
    await getRepo().dismissAnnouncement(user.id, context.params.id);
    return NextResponse.json({ ok: true });
  },
);
