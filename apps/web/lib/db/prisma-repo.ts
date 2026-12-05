import {
  DEFAULT_SETTINGS,
  type DailyEntry,
  type DailyEntryInput,
  type GymLog,
  type InsightType,
  type Mood,
  type PrayerLog,
  type ProfileUpdate,
  type SessionUser,
  type UserSettings,
  DIARY_SECTIONS,
  type DiarySection,
  type CustomTarget,
} from "@lifeos/shared-types";
import { Prisma, type PrismaClient } from "@prisma/client";
import { format } from "date-fns";
import { getPrisma } from "./prisma";
import type {
  Repo,
  StoredCredential,
  StoredInsight,
  StoredMemorySummary,
} from "./repository";

type EntryWithRelations = {
  id: string;
  userId: string;
  entryDate: Date;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatsG: number | null;
  waterMl: number | null;
  weightKg: { toNumber(): number } | null;
  mood: string | null;
  notesEncrypted: Uint8Array | Buffer | null;
  deepWorkMinutes: number | null;
  studyMinutes: number | null;
  focusScore: number | null;
  goalsCompleted: number | null;
  goalsTotal: number | null;
  quranAyahs: number | null;
  quranSurah: string | null;
  quranStartAyah: number | null;
  quranEndAyah: number | null;
  quranJuz: number | null;
  quranPage: number | null;
  arabicMinutes: number | null;
  tajweedMinutes: number | null;
  aiMinutes: number | null;
  learningLog: unknown;
  dailyScore: number | null;
  createdAt: Date;
  updatedAt: Date;
  prayers: Array<{
    prayerName: string;
    status: string;
    jamaat: boolean | null;
    reason: string | null;
  }>;
  gymLogs: Array<{
    status: string;
    category: string | null;
    customLabel: string | null;
    durationMinutes: number | null;
  }>;
};

function toSessionUser(user: {
  id: string;
  email: string;
  timezone: string;
  encryptionSalt: string;
  displayName: string | null;
  avatar: string | null;
}): SessionUser {
  return {
    id: user.id,
    email: user.email,
    timezone: user.timezone,
    encryptionSalt: user.encryptionSalt,
    displayName: user.displayName,
    avatar: user.avatar,
  };
}

function parseStringList(value: unknown, max: number): string[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return null;
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 32))
    .slice(0, max);
}

function parseCustomTargets(value: unknown): CustomTarget[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return null;
  return value
    .filter(
      (item): item is CustomTarget =>
        !!item &&
        typeof item === "object" &&
        typeof (item as CustomTarget).name === "string" &&
        typeof (item as CustomTarget).value === "number",
    )
    .map((item) => ({
      name: item.name.slice(0, 32),
      unit: typeof item.unit === "string" ? item.unit.slice(0, 16) : "",
      value: item.value,
    }))
    .slice(0, 8);
}

function parseLearningLog(value: unknown): Record<string, number> | null {
  if (value == null || typeof value !== "object" || Array.isArray(value)) return null;
  const next: Record<string, number> = {};
  for (const [key, minutes] of Object.entries(value as Record<string, unknown>)) {
    if (typeof minutes === "number" && Number.isFinite(minutes)) next[key.slice(0, 32)] = minutes;
  }
  return next;
}

function parseDiarySections(value: unknown): DiarySection[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return null;
  const allowed = new Set<string>(DIARY_SECTIONS);
  return value.filter((item): item is DiarySection =>
    typeof item === "string" && allowed.has(item),
  );
}

function toDateString(date: Date): string {
  // DATE columns come back as UTC midnight — format in UTC to avoid drift
  return format(
    new Date(date.getTime() + date.getTimezoneOffset() * 60_000),
    "yyyy-MM-dd",
  );
}

function toDomain(entry: EntryWithRelations): DailyEntry {
  const gym = entry.gymLogs[0];
  return {
    id: entry.id,
    userId: entry.userId,
    entryDate: toDateString(entry.entryDate),
    calories: entry.calories,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatsG: entry.fatsG,
    waterMl: entry.waterMl,
    weightKg: entry.weightKg ? Number(entry.weightKg) : null,
    mood: (entry.mood as Mood | null) ?? null,
    notesEncrypted: entry.notesEncrypted
      ? Buffer.from(entry.notesEncrypted).toString("base64")
      : null,
    deepWorkMinutes: entry.deepWorkMinutes,
    studyMinutes: entry.studyMinutes,
    focusScore: entry.focusScore,
    goalsCompleted: entry.goalsCompleted,
    goalsTotal: entry.goalsTotal,
    quranAyahs: entry.quranAyahs,
    quranSurah: entry.quranSurah,
    quranStartAyah: entry.quranStartAyah,
    quranEndAyah: entry.quranEndAyah,
    quranJuz: entry.quranJuz,
    quranPage: entry.quranPage,
    arabicMinutes: entry.arabicMinutes,
    tajweedMinutes: entry.tajweedMinutes,
    aiMinutes: entry.aiMinutes,
    learningLog: parseLearningLog(entry.learningLog),
    prayers: entry.prayers.map(
      (p): PrayerLog => ({
        prayerName: p.prayerName as PrayerLog["prayerName"],
        status: p.status as PrayerLog["status"],
        jamaat: p.jamaat ?? null,
        reason: p.reason ?? null,
      }),
    ),
    gym: gym
      ? ({
          status: gym.status as GymLog["status"],
          category: (gym.category as GymLog["category"]) ?? null,
          customLabel: gym.customLabel,
          durationMinutes: gym.durationMinutes,
        } satisfies GymLog)
      : null,
    dailyScore: entry.dailyScore,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  };
}

export class PrismaRepo implements Repo {
  readonly kind = "prisma" as const;
  private db: PrismaClient;

  constructor() {
    this.db = getPrisma();
  }

  async getUserById(id: string): Promise<SessionUser | null> {
    const user = await this.db.user.findUnique({ where: { id } });
    return user ? toSessionUser(user) : null;
  }

  async getUserByEmail(email: string): Promise<SessionUser | null> {
    const user = await this.db.user.findUnique({ where: { email } });
    return user ? toSessionUser(user) : null;
  }

  async createUser(
    email: string,
    encryptionSalt: string,
    timezone: string,
  ): Promise<SessionUser> {
    const user = await this.db.user.create({
      data: { email, encryptionSalt, timezone },
    });
    return toSessionUser(user);
  }

  async deleteUser(id: string): Promise<void> {
    // Hard delete — cascades wipe entries, prayers, gym, AI memory, settings
    await this.db.user.delete({ where: { id } });
  }

  async getAbout(id: string): Promise<Buffer | null> {
    const u = await this.db.user.findUnique({ where: { id } });
    return u?.aboutEncrypted ? Buffer.from(u.aboutEncrypted) : null;
  }

  async saveAbout(id: string, about: Buffer | null): Promise<void> {
    await this.db.user.update({ where: { id }, data: { aboutEncrypted: about } });
  }

  async updateProfile(id: string, patch: ProfileUpdate): Promise<SessionUser> {
    const user = await this.db.user.update({
      where: { id },
      data: {
        ...(patch.displayName !== undefined
          ? { displayName: patch.displayName }
          : {}),
        ...(patch.avatar !== undefined ? { avatar: patch.avatar } : {}),
        ...(patch.timezone ? { timezone: patch.timezone } : {}),
      },
    });
    return toSessionUser(user);
  }

  async listUserIds(): Promise<string[]> {
    const users = await this.db.user.findMany({ select: { id: true } });
    return users.map((u: { id: string }) => u.id);
  }

  async getSettings(userId: string): Promise<UserSettings> {
    const settings = await this.db.userSettings.findUnique({
      where: { userId },
    });
    if (!settings) return { ...DEFAULT_SETTINGS };
    return {
      nutritionWeight: Number(settings.nutritionWeight),
      prayerWeight: Number(settings.prayerWeight),
      gymWeight: Number(settings.gymWeight),
      productivityWeight: Number(settings.productivityWeight),
      moodWeight: Number(settings.moodWeight),
      calorieTarget: settings.calorieTarget,
      proteinTarget: settings.proteinTarget,
      gymDaysPerWeek: settings.gymDaysPerWeek,
      weightGoalKg: settings.weightGoalKg == null ? null : Number(settings.weightGoalKg),
      carbsTarget: settings.carbsTarget,
      fatsTarget: settings.fatsTarget,
      waterTargetMl: settings.waterTargetMl,
      diarySections: parseDiarySections(settings.diarySections),
      learningTopics: parseStringList(settings.learningTopics, 12),
      mainGoal: settings.mainGoal,
      customTargets: parseCustomTargets(settings.customTargets),
    };
  }

  async updateSettings(
    userId: string,
    patch: Partial<UserSettings>,
  ): Promise<UserSettings> {
    const current = await this.getSettings(userId);
    const defined = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value !== undefined),
    ) as Partial<UserSettings>;
    const next = { ...current, ...defined };
    // Write columns explicitly. diarySections stays NULL when unset so an
    // existing diary keeps every section.
    const data = {
      nutritionWeight: next.nutritionWeight,
      prayerWeight: next.prayerWeight,
      gymWeight: next.gymWeight,
      productivityWeight: next.productivityWeight,
      moodWeight: next.moodWeight,
      calorieTarget: next.calorieTarget ?? null,
      proteinTarget: next.proteinTarget ?? null,
      gymDaysPerWeek: next.gymDaysPerWeek ?? null,
      weightGoalKg: next.weightGoalKg ?? null,
      carbsTarget: next.carbsTarget ?? null,
      fatsTarget: next.fatsTarget ?? null,
      waterTargetMl: next.waterTargetMl ?? null,
      diarySections:
        next.diarySections == null ? Prisma.DbNull : next.diarySections,
      learningTopics:
        next.learningTopics == null ? Prisma.DbNull : next.learningTopics,
      mainGoal: next.mainGoal ?? null,
      customTargets:
        next.customTargets == null
          ? Prisma.DbNull
          : (next.customTargets as unknown as Prisma.InputJsonValue),
    };
    await this.db.userSettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
    return next;
  }

  async upsertEntry(
    userId: string,
    input: DailyEntryInput,
    dailyScore: number | null,
  ): Promise<DailyEntry> {
    const entryDate = new Date(`${input.entryDate}T00:00:00Z`);
    const scalar = {
      calories: input.calories ?? null,
      proteinG: input.proteinG ?? null,
      carbsG: input.carbsG ?? null,
      fatsG: input.fatsG ?? null,
      waterMl: input.waterMl ?? null,
      weightKg: input.weightKg ?? null,
      mood: input.mood ?? null,
      notesEncrypted: input.notesEncrypted
        ? Buffer.from(input.notesEncrypted, "base64")
        : null,
      deepWorkMinutes: input.deepWorkMinutes ?? null,
      studyMinutes: input.studyMinutes ?? null,
      focusScore: input.focusScore ?? null,
      goalsCompleted: input.goalsCompleted ?? null,
      goalsTotal: input.goalsTotal ?? null,
      quranAyahs: input.quranAyahs ?? null,
      quranSurah: input.quranSurah ?? null,
      quranStartAyah: input.quranStartAyah ?? null,
      quranEndAyah: input.quranEndAyah ?? null,
      quranJuz: input.quranJuz ?? null,
      quranPage: input.quranPage ?? null,
      arabicMinutes: input.arabicMinutes ?? null,
      tajweedMinutes: input.tajweedMinutes ?? null,
      aiMinutes: input.aiMinutes ?? null,
      learningLog: input.learningLog == null ? Prisma.DbNull : input.learningLog,
      dailyScore,
    };

    const entry = await this.db.dailyEntry.upsert({
      where: { userId_entryDate: { userId, entryDate } },
      create: { userId, entryDate, ...scalar },
      update: scalar,
    });

    // Replace child logs wholesale — entries are small, idempotent writes win
    await this.db.prayerLog.deleteMany({ where: { dailyEntryId: entry.id } });
    if (input.prayers.length > 0) {
      await this.db.prayerLog.createMany({
        data: input.prayers.map((p) => ({
          dailyEntryId: entry.id,
          prayerName: p.prayerName,
          status: p.status,
          jamaat: p.jamaat ?? null,
          reason: p.reason ?? null,
        })),
      });
    }
    await this.db.gymLog.deleteMany({ where: { dailyEntryId: entry.id } });
    if (input.gym?.status) {
      await this.db.gymLog.create({
        data: {
          dailyEntryId: entry.id,
          status: input.gym.status,
          category: input.gym.category ?? null,
          customLabel: input.gym.customLabel ?? null,
          durationMinutes: input.gym.durationMinutes ?? null,
        },
      });
    }

    return (await this.getEntry(userId, input.entryDate))!;
  }

  async getEntry(userId: string, date: string): Promise<DailyEntry | null> {
    const entry = await this.db.dailyEntry.findUnique({
      where: {
        userId_entryDate: {
          userId,
          entryDate: new Date(`${date}T00:00:00Z`),
        },
      },
      include: { prayers: true, gymLogs: true },
    });
    return entry ? toDomain(entry) : null;
  }

  async getEntries(
    userId: string,
    from: string,
    to: string,
  ): Promise<DailyEntry[]> {
    const entries = await this.db.dailyEntry.findMany({
      where: {
        userId,
        entryDate: {
          gte: new Date(`${from}T00:00:00Z`),
          lte: new Date(`${to}T00:00:00Z`),
        },
      },
      include: { prayers: true, gymLogs: true },
      orderBy: { entryDate: "asc" },
    });
    return entries.map(toDomain);
  }

  async saveInsight(
    userId: string,
    insightType: InsightType,
    contentEncrypted: Buffer,
    dailyEntryId?: string | null,
  ): Promise<string> {
    const insight = await this.db.aiInsight.create({
      data: {
        userId,
        insightType,
        contentEncrypted,
        dailyEntryId: dailyEntryId ?? null,
      },
    });
    return insight.id;
  }

  async getInsights(userId: string, limit: number): Promise<StoredInsight[]> {
    const insights = await this.db.aiInsight.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { dailyEntry: { select: { entryDate: true } } },
    });
    return insights.map((i: {
      id: string;
      insightType: string;
      contentEncrypted: Buffer | null;
      dailyEntryId: string | null;
      dailyEntry: { entryDate: Date } | null;
      createdAt: Date;
    }) => ({
      id: i.id,
      insightType: i.insightType as InsightType,
      contentEncrypted: Buffer.from(i.contentEncrypted ?? Buffer.alloc(0)),
      dailyEntryId: i.dailyEntryId,
      entryDate: i.dailyEntry ? toDateString(i.dailyEntry.entryDate) : null,
      createdAt: i.createdAt.toISOString(),
    }));
  }

  async getInsightForEntry(
    userId: string,
    dailyEntryId: string,
  ): Promise<StoredInsight | null> {
    const insight = await this.db.aiInsight.findFirst({
      where: { userId, dailyEntryId, insightType: "daily" },
      orderBy: { createdAt: "desc" },
      include: { dailyEntry: { select: { entryDate: true } } },
    });
    return insight
      ? {
          id: insight.id,
          insightType: insight.insightType as InsightType,
          contentEncrypted: Buffer.from(
            insight.contentEncrypted ?? Buffer.alloc(0),
          ),
          dailyEntryId: insight.dailyEntryId,
          entryDate: insight.dailyEntry
            ? toDateString(insight.dailyEntry.entryDate)
            : null,
          createdAt: insight.createdAt.toISOString(),
        }
      : null;
  }

  async saveMemorySummary(
    userId: string,
    periodType: "weekly" | "monthly",
    periodStart: string,
    periodEnd: string,
    summaryEncrypted: Buffer,
    embedding: number[] | null,
  ): Promise<string> {
    // raw SQL: `embedding` is Unsupported("vector(768)") in the Prisma schema
    const vectorLiteral = embedding ? `[${embedding.join(",")}]` : null;
    const rows = await this.db.$queryRaw<{ id: string }[]>`
      INSERT INTO ai_memory_summaries
        (user_id, period_type, period_start, period_end, summary_text_encrypted, embedding)
      VALUES
        (${userId}::uuid, ${periodType}, ${periodStart}::date, ${periodEnd}::date,
         ${summaryEncrypted}, ${vectorLiteral}::vector)
      RETURNING id`;
    return rows[0].id;
  }

  async getMemorySummaries(
    userId: string,
    periodType: "weekly" | "monthly" | null,
    limit: number,
  ): Promise<StoredMemorySummary[]> {
    const summaries = await this.db.aiMemorySummary.findMany({
      where: { userId, ...(periodType ? { periodType } : {}) },
      orderBy: { periodEnd: "desc" },
      take: limit,
    });
    return summaries.map((s: {
      id: string;
      periodType: string;
      periodStart: Date | null;
      periodEnd: Date | null;
      summaryTextEncrypted: Buffer | null;
      createdAt: Date;
    }) => ({
      id: s.id,
      periodType: s.periodType as "weekly" | "monthly",
      periodStart: s.periodStart ? toDateString(s.periodStart) : "",
      periodEnd: s.periodEnd ? toDateString(s.periodEnd) : "",
      summaryEncrypted: Buffer.from(s.summaryTextEncrypted ?? Buffer.alloc(0)),
      createdAt: s.createdAt.toISOString(),
    }));
  }

  async searchMemorySummaries(
    userId: string,
    queryEmbedding: number[],
    limit: number,
  ): Promise<StoredMemorySummary[]> {
    const vectorLiteral = `[${queryEmbedding.join(",")}]`;
    const rows = await this.db.$queryRaw<
      {
        id: string;
        period_type: string;
        period_start: Date | null;
        period_end: Date | null;
        summary_text_encrypted: Buffer | null;
        created_at: Date;
      }[]
    >`
      SELECT id, period_type, period_start, period_end,
             summary_text_encrypted, created_at
      FROM ai_memory_summaries
      WHERE user_id = ${userId}::uuid AND embedding IS NOT NULL
      ORDER BY embedding <=> ${vectorLiteral}::vector
      LIMIT ${limit}`;
    return rows.map((r: {
      id: string;
      period_type: string;
      period_start: Date | null;
      period_end: Date | null;
      summary_text_encrypted: Buffer | null;
      created_at: Date;
    }) => ({
      id: r.id,
      periodType: r.period_type as "weekly" | "monthly",
      periodStart: r.period_start ? toDateString(r.period_start) : "",
      periodEnd: r.period_end ? toDateString(r.period_end) : "",
      summaryEncrypted: Buffer.from(r.summary_text_encrypted ?? Buffer.alloc(0)),
      createdAt: r.created_at.toISOString(),
    }));
  }

  async getProfile(userId: string): Promise<Buffer | null> {
    const profile = await this.db.aiUserProfile.findUnique({
      where: { userId },
    });
    return profile?.profileTextEncrypted
      ? Buffer.from(profile.profileTextEncrypted)
      : null;
  }

  async saveProfile(userId: string, profileEncrypted: Buffer): Promise<void> {
    await this.db.aiUserProfile.upsert({
      where: { userId },
      create: { userId, profileTextEncrypted: profileEncrypted },
      update: { profileTextEncrypted: profileEncrypted, lastUpdated: new Date() },
    });
  }

  async getInsightsByType(
    userId: string,
    insightType: InsightType,
    limit: number,
  ): Promise<StoredInsight[]> {
    const insights = await this.db.aiInsight.findMany({
      where: { userId, insightType },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { dailyEntry: { select: { entryDate: true } } },
    });
    return insights.map((i: {
      id: string;
      insightType: string;
      contentEncrypted: Uint8Array | Buffer | null;
      dailyEntryId: string | null;
      dailyEntry: { entryDate: Date } | null;
      createdAt: Date;
    }) => ({
      id: i.id,
      insightType: i.insightType as InsightType,
      contentEncrypted: Buffer.from(i.contentEncrypted ?? Buffer.alloc(0)),
      dailyEntryId: i.dailyEntryId,
      entryDate: i.dailyEntry ? toDateString(i.dailyEntry.entryDate) : null,
      createdAt: i.createdAt.toISOString(),
    }));
  }

  async getCredentialsForUser(userId: string): Promise<StoredCredential[]> {
    const credentials = await this.db.webauthnCredential.findMany({
      where: { userId },
    });
    return credentials.map((c: {
      id: string;
      userId: string;
      publicKey: Uint8Array | Buffer;
      counter: bigint | number;
      transports: string | null;
    }) => ({
      id: c.id,
      userId: c.userId,
      publicKey: Buffer.from(c.publicKey),
      counter: Number(c.counter),
      transports: c.transports,
    }));
  }

  async getCredential(id: string): Promise<StoredCredential | null> {
    const c = await this.db.webauthnCredential.findUnique({ where: { id } });
    return c
      ? {
          id: c.id,
          userId: c.userId,
          publicKey: Buffer.from(c.publicKey),
          counter: Number(c.counter),
          transports: c.transports,
        }
      : null;
  }

  async saveCredential(credential: StoredCredential): Promise<void> {
    await this.db.webauthnCredential.create({
      data: {
        id: credential.id,
        userId: credential.userId,
        publicKey: credential.publicKey,
        counter: BigInt(credential.counter),
        transports: credential.transports,
      },
    });
  }

  async updateCredentialCounter(id: string, counter: number): Promise<void> {
    await this.db.webauthnCredential.update({
      where: { id },
      data: { counter: BigInt(counter) },
    });
  }

  async exportAll(userId: string): Promise<Record<string, unknown>> {
    const [user, settings, entries, insights] = await Promise.all([
      this.getUserById(userId),
      this.getSettings(userId),
      this.db.dailyEntry.findMany({
        where: { userId },
        include: { prayers: true, gymLogs: true },
        orderBy: { entryDate: "asc" },
      }),
      this.db.aiInsight.findMany({ where: { userId } }),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      user: { email: user?.email, timezone: user?.timezone },
      settings,
      entries: entries.map(toDomain),
      // AI content stays encrypted in exports — decryption happens client-side
      insights: insights.map((i: {
        id: string;
        insightType: string;
        contentEncrypted: Uint8Array | Buffer | null;
        createdAt: Date;
      }) => ({
        id: i.id,
        insightType: i.insightType,
        contentEncrypted: i.contentEncrypted
          ? Buffer.from(i.contentEncrypted).toString("base64")
          : null,
        createdAt: i.createdAt.toISOString(),
      })),
    };
  }

  async recordPresence(
    userId: string,
    geo: { country: string | null; city: string | null; region: string | null },
    signup: boolean,
  ): Promise<void> {
    const existing = await this.db.user.findUnique({
      where: { id: userId },
      select: { signupCountry: true, signupCity: true },
    });
    if (!existing) return;
    await this.db.user.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        ...(geo.country ? { lastCountry: geo.country } : {}),
        ...(geo.city ? { lastCity: geo.city } : {}),
        ...(geo.region ? { lastRegion: geo.region } : {}),
        ...((signup || !existing.signupCountry) && geo.country
          ? { signupCountry: geo.country }
          : {}),
        ...((signup || !existing.signupCity) && geo.city
          ? { signupCity: geo.city }
          : {}),
      },
    });
  }

  async listAdminUsers() {
    const users = await this.db.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { entries: true, credentials: true } },
      },
    });
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt.toISOString(),
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      country: user.lastCountry ?? user.signupCountry,
      city: user.lastCity ?? user.signupCity,
      region: user.lastRegion,
      hasPasskey: user._count.credentials > 0,
      daysLogged: user._count.entries,
    }));
  }

  async createFeedback(userId: string, message: string, page: string | null) {
    await this.db.feedback.create({
      data: { userId, message, page },
    });
  }

  async listFeedback() {
    const rows = await this.db.feedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { user: { select: { email: true, displayName: true } } },
    });
    return rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      email: row.user.email,
      displayName: row.user.displayName,
      message: row.message,
      page: row.page,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async createAnnouncement(
    authorId: string | null,
    title: string,
    body: string,
    audienceUserIds: string[],
  ) {
    await this.db.announcement.create({
      data: {
        title,
        body,
        createdBy: authorId,
        audiences:
          audienceUserIds.length > 0
            ? { create: audienceUserIds.map((userId) => ({ userId })) }
            : undefined,
      },
    });
  }

  async listAnnouncements() {
    const rows = await this.db.announcement.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { audiences: { select: { userId: true } } },
    });
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      audienceUserIds: row.audiences.map((item) => item.userId),
    }));
  }

  async listVisibleAnnouncements(userId: string) {
    const rows = await this.db.announcement.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        audiences: { select: { userId: true } },
        dismissals: { where: { userId }, select: { userId: true } },
      },
    });
    return rows
      .filter(
        (row) =>
          row.dismissals.length === 0 &&
          (row.audiences.length === 0 ||
            row.audiences.some((item) => item.userId === userId)),
      )
      .map((row) => ({
        id: row.id,
        title: row.title,
        body: row.body,
        createdAt: row.createdAt.toISOString(),
      }));
  }

  async dismissAnnouncement(userId: string, announcementId: string) {
    await this.db.announcementDismissal.upsert({
      where: { announcementId_userId: { announcementId, userId } },
      create: { announcementId, userId },
      update: {},
    });
  }
}
