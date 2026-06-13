/**
 * Long-term profile maintenance — docs/ARCHITECTURE.md memory tier 3.
 * The single evolving "user profile" document, AI-maintained after each
 * weekly review, stored encrypted in ai_user_profile.
 */
import type { SessionUser } from "@lifeos/shared-types";
import { generateText } from "@/lib/ai/provider";
import { buildProfileUpdatePrompt } from "@/lib/ai/prompts/profile-update";
import { profileOutputSchema } from "@/lib/ai/schemas";
import { getRepo } from "@/lib/db";
import { encryptForUser } from "@/lib/encryption/server";
import { getProfileText } from "./shared";

export async function updateProfileFromWeekly(
  user: SessionUser,
  weeklyReview: string,
  weekJson: string,
): Promise<string> {
  const prompt = buildProfileUpdatePrompt({
    currentProfile: await getProfileText(user),
    weeklyReview,
    weekJson,
  });

  const raw = await generateText(prompt, { maxOutputTokens: 400, timeoutMs: 15000 });
  const profile = profileOutputSchema.parse(raw);

  await getRepo().saveProfile(user.id, encryptForUser(user.id, profile));
  return profile;
}
