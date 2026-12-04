import type { SessionUser } from "@lifeos/shared-types";
import { requireUser } from "@/lib/auth/session";

/**
 * Owner allow-list. The commit identity on this repo is the account that
 * ships Safar. SAFAR_ADMIN_EMAILS can add more addresses without a code
 * change; it is optional, so the owner can open the panel before any new
 * environment variable is set.
 */
const OWNER_EMAILS = ["anasbhai8580@gmail.com"];

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const extras = (process.env.SAFAR_ADMIN_EMAILS ?? "")
    .split(/[,;\s]+/)
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return OWNER_EMAILS.includes(normalized) || extras.includes(normalized);
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isAdminEmail(user.email)) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return user;
}
