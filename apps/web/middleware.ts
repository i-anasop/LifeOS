import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminCookieValid,
  adminFailureDelay,
  adminKeysMatch,
  clientIp,
  noteAdminFailure,
  signAdminCookie,
} from "@/lib/auth/admin-gate";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login" && request.method === "GET") {
    return NextResponse.next();
  }

  if (pathname === "/api/admin/session" && request.method === "POST") {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (await adminCookieValid(token)) {
    return NextResponse.next();
  }

  const presented = request.nextUrl.searchParams.get("key");
  if (presented && pathname === "/admin") {
    const ip = clientIp(request.headers.get("x-forwarded-for"));
    const ok = await adminKeysMatch(presented);
    if (ok) {
      const signed = await signAdminCookie();
      if (signed) {
        const clean = request.nextUrl.clone();
        clean.pathname = "/admin";
        clean.search = "";
        const response = NextResponse.redirect(clean);
        response.cookies.set(ADMIN_COOKIE, signed, adminCookieOptions());
        return response;
      }
    }
    const count = noteAdminFailure(ip);
    await new Promise((resolve) => setTimeout(resolve, adminFailureDelay(count)));
  }

  return new NextResponse("Not Found", {
    status: 404,
    headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
