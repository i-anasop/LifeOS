import type { SessionUser } from "@lifeos/shared-types";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminCookieValid } from "@/lib/auth/admin-gate";
import { getSessionUser } from "@/lib/auth/session";

/**
 * Admin routes require the signed ADMIN_KEY cookie. An email allow-list is
 * not a grant: without the cookie the caller gets 404.
 */
export async function requireAdmin(): Promise<SessionUser | null> {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!(await adminCookieValid(token))) {
    throw Object.assign(new Error("Not found"), { status: 404 });
  }
  return getSessionUser();
}
