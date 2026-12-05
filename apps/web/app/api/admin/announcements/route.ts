import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { getRepo } from "@/lib/db";
import { announcementSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const POST = withErrorHandling(async (request: NextRequest) => {
  const admin = await requireAdmin();
  const { title, body, audienceUserIds } = announcementSchema.parse(
    await request.json(),
  );
  await getRepo().createAnnouncement(
    admin?.id ?? null,
    title,
    body,
    audienceUserIds ?? [],
  );
  return NextResponse.json({ ok: true });
});
