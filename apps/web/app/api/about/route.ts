import { NextRequest, NextResponse } from "next/server";
import { withErrorHandling } from "@/lib/api";
import { requireUser } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { decryptForUser, encryptForUser } from "@/lib/encryption/server";
import { aboutSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** GET /api/about — the user's "about me" note (decrypted in-memory). */
export const GET = withErrorHandling(async () => {
  const user = await requireUser();
  const enc = await getRepo().getAbout(user.id);
  let about = "";
  if (enc) {
    try {
      about = decryptForUser(user.id, enc);
    } catch {
      about = "";
    }
  }
  return NextResponse.json({ about });
});

/** PUT /api/about — save (encrypted at rest); empty clears it. */
export const PUT = withErrorHandling(async (request: NextRequest) => {
  const user = await requireUser();
  const { about } = aboutSchema.parse(await request.json());
  const trimmed = about.trim();
  await getRepo().saveAbout(
    user.id,
    trimmed ? encryptForUser(user.id, trimmed) : null,
  );
  return NextResponse.json({ ok: true });
});
