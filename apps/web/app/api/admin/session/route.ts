import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminFailureDelay,
  adminKeysMatch,
  clientIp,
  noteAdminFailure,
  signAdminCookie,
} from "@/lib/auth/admin-gate";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers.get("x-forwarded-for"));
  let given = "";
  try {
    const body = (await request.json()) as { key?: unknown };
    if (typeof body.key === "string") given = body.key;
  } catch {
    given = "";
  }

  const ok = await adminKeysMatch(given);
  if (!ok) {
    const count = noteAdminFailure(ip);
    await new Promise((resolve) => setTimeout(resolve, adminFailureDelay(count)));
    return NextResponse.json({ ok: false }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const signed = await signAdminCookie();
  if (!signed) {
    return NextResponse.json({ ok: false }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const response = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
  response.cookies.set(ADMIN_COOKIE, signed, adminCookieOptions());
  return response;
}
