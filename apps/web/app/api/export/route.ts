import { NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/export — one-click full data export (JSON). */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const data = await getRepo().exportAll(user.id);
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="lifeos-export-${
        new Date().toISOString().slice(0, 10)
      }.json"`,
    },
  });
});
