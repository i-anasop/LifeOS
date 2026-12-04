import type { NextRequest } from "next/server";
import { getRepo } from "@/lib/db";
import { readRequestGeo } from "@/lib/geo";

/**
 * Record a sign-in. Failures are swallowed so a missing column or a quiet
 * geo header can never block authentication or touch diary data.
 */
export async function rememberVisit(
  userId: string,
  request: NextRequest,
  signup: boolean,
): Promise<void> {
  try {
    await getRepo().recordPresence(userId, readRequestGeo(request), signup);
  } catch (error) {
    console.error("[presence] skipped");
    if (process.env.NODE_ENV !== "production") console.error(error);
  }
}
