import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { dateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** GET /api/entries/:date — fetch a specific day. */
export const GET = withErrorHandling(
  async (_request: NextRequest, context: { params: { date: string } }) => {
    const user = await requireUser();
    const date = dateSchema.parse(context.params.date);
    const entry = await getRepo().getEntry(user.id, date);
    return NextResponse.json({ entry });
  },
);
