/**
 * In-memory repository for UI development without a database.
 * Active when DATABASE_URL is unset or MOCK_DATA=true.
 * Seeds ~40 days of realistic demo data, scored through the real
 * scoring engine (lib/scoring) so the UI exercises true code paths.
 */
import {
  DEFAULT_SETTINGS,
  PRAYER_NAMES,
  type DailyEntry,
  type DailyEntryInput,
  type GymCategory,
  type GymStatus,
  type InsightType,
  type Mood,
  type PrayerLog,
  type PrayerStatus,
  type ProfileUpdate,
  type SessionUser,
  type UserSettings,
} from "@lifeos/shared-types";
import { randomUUID } from "node:crypto";
import { ayahCountForSurah, QURAN_SURAH_OPTIONS } from "@/lib/quran";
import { encryptForUser } from "@/lib/encryption/server";
import { dailyScore } from "@/lib/scoring";
import { shiftDate, todayInTimezone } from "@/lib/utils/dates";
import type {
  AdminUserRecord,
  AnnouncementRecord,
  FeedbackRecord,
  Repo,
  StoredCredential,
  StoredInsight,
  StoredMemorySummary,
  VisibleAnnouncement,
} from "./repository";
import type { RequestGeo } from "@/lib/geo";

interface Presence {
  createdAt: string;
  lastLoginAt: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  signupCountry: string | null;
  signupCity: string | null;
}

interface MockAnnouncement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  createdBy: string | null;
  audienceUserIds: string[];
}

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_EMAIL = "demo@sahar.app";
const DEMO_TIMEZONE = "Asia/Karachi";
// Fixed salt so the demo passphrase always derives the same key
const DEMO_SALT = "TGlmZU9TRGVtb1NhbHQh";

interface MockState {
  users: Map<string, SessionUser>;
  settings: Map<string, UserSettings>;
  entries: Map<string, DailyEntry[]>;
  insights: Map<string, StoredInsight[]>;
  credentials: Map<string, StoredCredential>;
  summaries: Map<string, (StoredMemorySummary & { embedding: number[] | null })[]>;
  profiles: Map<string, Buffer>;
  about: Map<string, Buffer>;
  presence: Map<string, Presence>;
  feedback: FeedbackRecord[];
  announcements: MockAnnouncement[];
  dismissals: { announcementId: string; userId: string }[];
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, weighted: [T, number][]): T {
  const total = weighted.reduce((sum, [, w]) => sum + w, 0);
  let roll = rand() * total;
  for (const [value, weight] of weighted) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return weighted[weighted.length - 1][0];
}

const GYM_ROTATION: GymCategory[] = ["chest", "back", "legs", "shoulders", "arms"];

function seedEntries(): DailyEntry[] {
  const rand = mulberry32(20260612);
  const today = todayInTimezone(DEMO_TIMEZONE);
  const entries: DailyEntry[] = [];

  // Seed 40 days ending yesterday — today stays open for the entry form
  for (let i = 40; i >= 1; i--) {
    const date = shiftDate(today, -i);
    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // a rough "good day" factor drives correlated values
    const discipline = rand();

    const prayers: PrayerLog[] = PRAYER_NAMES.map((prayerName) => {
      const fajrPenalty = prayerName === "fajr" && isWeekend ? 0.35 : 0;
      const quality = discipline - fajrPenalty + rand() * 0.3;
      const status: PrayerStatus =
        quality > 0.55 ? "on_time" : quality > 0.3 ? "qaza" : "missed";
      return { prayerName, status };
    });

    const isRestDay = dayOfWeek === 5 || dayOfWeek === 0; // Fri + Sun rest
    const gymStatus: GymStatus = isRestDay
      ? "rest_day"
      : pick(rand, [
          ["completed", discipline > 0.4 ? 8 : 4],
          ["missed", discipline > 0.4 ? 1 : 4],
        ]);

    const protein = Math.round(95 + discipline * 50 + rand() * 15);
    const calories = Math.round(2250 + (rand() - 0.4) * 600);

    const moodRoll = discipline + rand() * 0.4;
    const mood: Mood =
      moodRoll > 0.95
        ? "excellent"
        : moodRoll > 0.65
          ? "good"
          : moodRoll > 0.35
            ? "neutral"
            : moodRoll > 0.18
              ? "bad"
              : "very_bad";

    const goalsTotal = 3 + Math.floor(rand() * 3);
    const goalsCompleted = Math.min(
      goalsTotal,
      Math.round(goalsTotal * (discipline * 0.7 + rand() * 0.4)),
    );

    const quranSurah =
      QURAN_SURAH_OPTIONS[Math.floor(rand() * QURAN_SURAH_OPTIONS.length)]?.name ??
      "Al-Baqarah";
    const quranAyahCount = ayahCountForSurah(quranSurah);
    const quranEndAyah = Math.max(
      1,
      Math.min(
        quranAyahCount,
        Math.round(15 + discipline * 60 + rand() * 10),
      ),
    );

    const input: DailyEntryInput = {
      entryDate: date,
      calories,
      proteinG: protein,
      carbsG: Math.round(calories * 0.45 / 4),
      fatsG: Math.round(calories * 0.3 / 9),
      waterMl: Math.round(2000 + rand() * 1500),
      weightKg: Math.round((78 - i * 0.04 + rand() * 0.6) * 10) / 10,
      mood,
      notesEncrypted: null, // E2EE — only real client-encrypted notes are stored
      deepWorkMinutes: Math.round(60 + discipline * 180 + rand() * 60),
      studyMinutes: Math.round(rand() * 90),
      focusScore: Math.max(1, Math.min(10, Math.round(3 + discipline * 5 + rand() * 2))),
      goalsCompleted,
      goalsTotal,
      quranSurah,
      quranStartAyah: 1,
      quranEndAyah,
      quranJuz: 1 + Math.floor(rand() * 3),
      quranPage: 1 + Math.floor(rand() * 30),
      quranAyahs: quranEndAyah,
      arabicMinutes: Math.round(rand() * 45),
      tajweedMinutes: Math.round(rand() * 30),
      aiMinutes: Math.round(rand() * 60),
      prayers,
      gym: {
        status: gymStatus,
        category:
          gymStatus === "completed"
            ? GYM_ROTATION[entries.length % GYM_ROTATION.length]
            : null,
        durationMinutes: gymStatus === "completed" ? 50 + Math.round(rand() * 30) : null,
      },
    };

    const { daily } = dailyScore(
      { ...input, prayers: input.prayers, gym: input.gym },
      DEFAULT_SETTINGS,
    );

    const now = new Date().toISOString();
    entries.push({
      ...input,
      id: randomUUID(),
      userId: DEMO_USER_ID,
      dailyScore: daily,
      createdAt: now,
      updatedAt: now,
    });
  }

  return entries;
}

function seedInsights(entries: DailyEntry[]): StoredInsight[] {
  const texts: [number, string][] = [
    [
      1,
      "Strong close to the week — all five prayers on time and a 130g protein day. Your last three gym sessions all landed on days you hit Fajr on time; that morning momentum is clearly doing work for you.",
    ],
    [
      3,
      "Deep work crossed 4 hours today, your best this week, and it came right after a rest day. Your focus scores keep peaking the day after recovery — worth protecting that rhythm.",
    ],
    [
      6,
      "Mood dipped to 'bad' today after two days of sub-100g protein and a missed Dhuhr. The pattern from your last 7 days suggests nutrition slippage shows up in your mood about a day later.",
    ],
  ];
  return texts.map(([daysAgo, text]) => {
    const entry = entries[entries.length - daysAgo];
    return {
      id: randomUUID(),
      insightType: "daily" as InsightType,
      contentEncrypted: encryptForUser(DEMO_USER_ID, text),
      dailyEntryId: entry?.id ?? null,
      entryDate: entry?.entryDate ?? null,
      createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    };
  });
}

function createState(): MockState {
  const demoUser: SessionUser = {
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    timezone: DEMO_TIMEZONE,
    encryptionSalt: DEMO_SALT,
    displayName: "Abdullah",
    avatar: null,
    isDemo: true,
  };
  const entries = seedEntries();
  const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
  const sara = "00000000-0000-4000-8000-000000000002";
  const omar = "00000000-0000-4000-8000-000000000003";
  return {
    users: new Map<string, SessionUser>([
      [DEMO_USER_ID, demoUser],
      [
        sara,
        {
          id: sara,
          email: "sara@example.com",
          timezone: "Europe/London",
          encryptionSalt: DEMO_SALT,
          displayName: "Sara",
          avatar: null,
        },
      ],
      [
        omar,
        {
          id: omar,
          email: "omar@example.com",
          timezone: "America/Toronto",
          encryptionSalt: DEMO_SALT,
          displayName: "Omar",
          avatar: null,
        },
      ],
    ]),
    settings: new Map([
      [DEMO_USER_ID, { ...DEFAULT_SETTINGS }],
      [sara, { ...DEFAULT_SETTINGS }],
      [omar, { ...DEFAULT_SETTINGS }],
    ]),
    entries: new Map<string, DailyEntry[]>([
      [DEMO_USER_ID, entries],
      [sara, []],
      [omar, []],
    ]),
    insights: new Map([[DEMO_USER_ID, seedInsights(entries)]]),
    credentials: new Map<string, StoredCredential>([
      [
        "sara-passkey",
        {
          id: "sara-passkey",
          userId: sara,
          publicKey: Buffer.alloc(8),
          counter: 1,
          transports: null,
        },
      ],
    ]),
    summaries: new Map([[DEMO_USER_ID, []]]),
    profiles: new Map(),
    about: new Map(),
    presence: new Map<string, Presence>([
      [
        DEMO_USER_ID,
        {
          createdAt: daysAgo(46),
          lastLoginAt: new Date().toISOString(),
          country: "PK",
          city: "Karachi",
          region: "SD",
          signupCountry: "PK",
          signupCity: "Karachi",
        },
      ],
      [
        sara,
        {
          createdAt: daysAgo(18),
          lastLoginAt: daysAgo(1),
          country: "GB",
          city: "London",
          region: "ENG",
          signupCountry: "GB",
          signupCity: "London",
        },
      ],
      [
        omar,
        {
          createdAt: daysAgo(3),
          lastLoginAt: null,
          country: "CA",
          city: "Toronto",
          region: "ON",
          signupCountry: "CA",
          signupCity: "Toronto",
        },
      ],
    ]),
    feedback: [
      {
        id: "feedback-demo",
        userId: sara,
        email: "sara@example.com",
        displayName: "Sara",
        message: "The calendar is the part I open every morning. Thank you.",
        page: "/calendar",
        createdAt: daysAgo(2),
      },
    ],
    announcements: [],
    dismissals: [],
  };
}

function toStoredSummary(
  s: StoredMemorySummary & { embedding: number[] | null },
): StoredMemorySummary {
  return {
    id: s.id,
    periodType: s.periodType,
    periodStart: s.periodStart,
    periodEnd: s.periodEnd,
    summaryEncrypted: s.summaryEncrypted,
    createdAt: s.createdAt,
  };
}

// Survive Next.js dev-server hot reloads
const globalStore = globalThis as unknown as { __lifeosMock?: MockState };

export class MockRepo implements Repo {
  readonly kind = "mock" as const;

  private get state(): MockState {
    if (!globalStore.__lifeosMock) globalStore.__lifeosMock = createState();
    const state = globalStore.__lifeosMock;
    if (!state.presence) state.presence = new Map();
    if (!state.feedback) state.feedback = [];
    if (!state.announcements) state.announcements = [];
    if (!state.dismissals) state.dismissals = [];
    return state;
  }

  async getUserById(id: string) {
    return this.state.users.get(id) ?? null;
  }

  async getUserByEmail(email: string) {
    for (const user of this.state.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async createUser(email: string, encryptionSalt: string, timezone: string) {
    const user: SessionUser = {
      id: randomUUID(),
      email,
      timezone,
      encryptionSalt,
      displayName: null,
      avatar: null,
    };
    this.state.users.set(user.id, user);
    this.state.settings.set(user.id, { ...DEFAULT_SETTINGS });
    this.state.entries.set(user.id, []);
    this.state.insights.set(user.id, []);
    this.state.presence.set(user.id, {
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      country: null,
      city: null,
      region: null,
      signupCountry: null,
      signupCity: null,
    });
    return user;
  }

  async updateProfile(id: string, patch: ProfileUpdate) {
    const user = this.state.users.get(id);
    if (!user) throw new Error("User not found");
    if (patch.displayName !== undefined) user.displayName = patch.displayName;
    if (patch.avatar !== undefined) user.avatar = patch.avatar;
    if (patch.timezone) user.timezone = patch.timezone;
    return user;
  }

  async getAbout(id: string) {
    return this.state.about.get(id) ?? null;
  }

  async saveAbout(id: string, about: Buffer | null) {
    if (about) this.state.about.set(id, about);
    else this.state.about.delete(id);
  }

  async deleteUser(id: string) {
    this.state.users.delete(id);
    this.state.settings.delete(id);
    this.state.entries.delete(id);
    this.state.insights.delete(id);
    this.state.summaries.delete(id);
    this.state.profiles.delete(id);
    this.state.about.delete(id);
    for (const [credId, cred] of this.state.credentials) {
      if (cred.userId === id) this.state.credentials.delete(credId);
    }
  }

  async listUserIds() {
    return [...this.state.users.keys()];
  }

  async getSettings(userId: string) {
    return this.state.settings.get(userId) ?? { ...DEFAULT_SETTINGS };
  }

  async updateSettings(userId: string, patch: Partial<UserSettings>) {
    const defined = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value !== undefined),
    ) as Partial<UserSettings>;
    const next = { ...(await this.getSettings(userId)), ...defined };
    this.state.settings.set(userId, next);
    return next;
  }

  async upsertEntry(
    userId: string,
    input: DailyEntryInput,
    score: number | null,
  ): Promise<DailyEntry> {
    const list = this.state.entries.get(userId) ?? [];
    const existing = list.find((e) => e.entryDate === input.entryDate);
    const now = new Date().toISOString();
    if (existing) {
      Object.assign(existing, input, { dailyScore: score, updatedAt: now });
      return existing;
    }
    const entry: DailyEntry = {
      ...input,
      id: randomUUID(),
      userId,
      dailyScore: score,
      createdAt: now,
      updatedAt: now,
    };
    list.push(entry);
    list.sort((a, b) => (a.entryDate < b.entryDate ? -1 : 1));
    this.state.entries.set(userId, list);
    return entry;
  }

  async getEntry(userId: string, date: string) {
    return (
      (this.state.entries.get(userId) ?? []).find(
        (e) => e.entryDate === date,
      ) ?? null
    );
  }

  async getEntries(userId: string, from: string, to: string) {
    return (this.state.entries.get(userId) ?? []).filter(
      (e) => e.entryDate >= from && e.entryDate <= to,
    );
  }

  async saveInsight(
    userId: string,
    insightType: InsightType,
    contentEncrypted: Buffer,
    dailyEntryId?: string | null,
  ) {
    const list = this.state.insights.get(userId) ?? [];
    const entry = dailyEntryId
      ? (this.state.entries.get(userId) ?? []).find((e) => e.id === dailyEntryId)
      : null;
    const insight: StoredInsight = {
      id: randomUUID(),
      insightType,
      contentEncrypted,
      dailyEntryId: dailyEntryId ?? null,
      entryDate: entry?.entryDate ?? null,
      createdAt: new Date().toISOString(),
    };
    list.unshift(insight);
    this.state.insights.set(userId, list);
    return insight.id;
  }

  async getInsights(userId: string, limit: number) {
    return (this.state.insights.get(userId) ?? [])
      .slice()
      .sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
      .slice(0, limit);
  }

  async getInsightForEntry(userId: string, dailyEntryId: string) {
    return (
      (this.state.insights.get(userId) ?? []).find(
        (i) => i.dailyEntryId === dailyEntryId && i.insightType === "daily",
      ) ?? null
    );
  }

  async saveMemorySummary(
    userId: string,
    periodType: "weekly" | "monthly",
    periodStart: string,
    periodEnd: string,
    summaryEncrypted: Buffer,
    embedding: number[] | null,
  ) {
    const list = this.state.summaries.get(userId) ?? [];
    const summary = {
      id: randomUUID(),
      periodType,
      periodStart,
      periodEnd,
      summaryEncrypted,
      embedding,
      createdAt: new Date().toISOString(),
    };
    list.push(summary);
    this.state.summaries.set(userId, list);
    return summary.id;
  }

  async getMemorySummaries(
    userId: string,
    periodType: "weekly" | "monthly" | null,
    limit: number,
  ) {
    return (this.state.summaries.get(userId) ?? [])
      .filter((s) => !periodType || s.periodType === periodType)
      .sort((a, b) => (a.periodEnd > b.periodEnd ? -1 : 1))
      .slice(0, limit)
      .map(toStoredSummary);
  }

  async searchMemorySummaries(
    userId: string,
    queryEmbedding: number[],
    limit: number,
  ) {
    const cosine = (a: number[], b: number[]) => {
      let dot = 0;
      let normA = 0;
      let normB = 0;
      for (let i = 0; i < Math.min(a.length, b.length); i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
      }
      return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
    };
    return (this.state.summaries.get(userId) ?? [])
      .filter((s) => s.embedding)
      .map((s) => ({ s, score: cosine(s.embedding!, queryEmbedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ s }) => toStoredSummary(s));
  }

  async getProfile(userId: string) {
    return this.state.profiles.get(userId) ?? null;
  }

  async saveProfile(userId: string, profileEncrypted: Buffer) {
    this.state.profiles.set(userId, profileEncrypted);
  }

  async getInsightsByType(
    userId: string,
    insightType: InsightType,
    limit: number,
  ) {
    return (this.state.insights.get(userId) ?? [])
      .filter((i) => i.insightType === insightType)
      .sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
      .slice(0, limit);
  }

  async getCredentialsForUser(userId: string) {
    return [...this.state.credentials.values()].filter(
      (c) => c.userId === userId,
    );
  }

  async getCredential(id: string) {
    return this.state.credentials.get(id) ?? null;
  }

  async saveCredential(credential: StoredCredential) {
    this.state.credentials.set(credential.id, credential);
  }

  async updateCredentialCounter(id: string, counter: number) {
    const cred = this.state.credentials.get(id);
    if (cred) cred.counter = counter;
  }

  async exportAll(userId: string) {
    const user = await this.getUserById(userId);
    return {
      exportedAt: new Date().toISOString(),
      user: { email: user?.email, timezone: user?.timezone },
      settings: await this.getSettings(userId),
      entries: this.state.entries.get(userId) ?? [],
      insights: (this.state.insights.get(userId) ?? []).map((i) => ({
        id: i.id,
        insightType: i.insightType,
        contentEncrypted: i.contentEncrypted.toString("base64"),
        createdAt: i.createdAt,
      })),
    };
  }

  async recordPresence(userId: string, geo: RequestGeo, signup: boolean) {
    const current = this.state.presence.get(userId) ?? {
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      country: null,
      city: null,
      region: null,
      signupCountry: null,
      signupCity: null,
    };
    this.state.presence.set(userId, {
      ...current,
      lastLoginAt: new Date().toISOString(),
      country: geo.country ?? current.country,
      city: geo.city ?? current.city,
      region: geo.region ?? current.region,
      signupCountry:
        current.signupCountry ?? (signup || geo.country ? geo.country : null),
      signupCity: current.signupCity ?? (signup || geo.city ? geo.city : null),
    });
  }

  async listAdminUsers(): Promise<AdminUserRecord[]> {
    return [...this.state.users.values()].map((user) => {
      const presence = this.state.presence.get(user.id);
      const creds = [...this.state.credentials.values()].filter(
        (c) => c.userId === user.id,
      );
      return {
        id: user.id,
        email: user.email,
        displayName: user.displayName ?? null,
        createdAt: presence?.createdAt ?? new Date().toISOString(),
        lastLoginAt: presence?.lastLoginAt ?? null,
        country: presence?.country ?? presence?.signupCountry ?? null,
        city: presence?.city ?? presence?.signupCity ?? null,
        region: presence?.region ?? null,
        hasPasskey: creds.length > 0,
        daysLogged: (this.state.entries.get(user.id) ?? []).length,
      };
    });
  }

  async createFeedback(userId: string, message: string, page: string | null) {
    const user = this.state.users.get(userId);
    this.state.feedback.unshift({
      id: randomUUID(),
      userId,
      email: user?.email ?? "",
      displayName: user?.displayName ?? null,
      message,
      page,
      createdAt: new Date().toISOString(),
    });
  }

  async listFeedback() {
    return this.state.feedback;
  }

  async createAnnouncement(
    authorId: string | null,
    title: string,
    body: string,
    audienceUserIds: string[],
  ) {
    this.state.announcements.unshift({
      id: randomUUID(),
      title,
      body,
      createdAt: new Date().toISOString(),
      createdBy: authorId,
      audienceUserIds,
    });
  }

  async listAnnouncements(): Promise<AnnouncementRecord[]> {
    return this.state.announcements.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      createdAt: item.createdAt,
      audienceUserIds: item.audienceUserIds,
    }));
  }

  async listVisibleAnnouncements(userId: string): Promise<VisibleAnnouncement[]> {
    return this.state.announcements
      .filter(
        (item) =>
          !this.state.dismissals.some(
            (d) => d.announcementId === item.id && d.userId === userId,
          ) &&
          (item.audienceUserIds.length === 0 ||
            item.audienceUserIds.includes(userId)),
      )
      .map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        createdAt: item.createdAt,
      }));
  }

  async dismissAnnouncement(userId: string, announcementId: string) {
    if (
      this.state.dismissals.some(
        (d) => d.announcementId === announcementId && d.userId === userId,
      )
    ) {
      return;
    }
    this.state.dismissals.push({ announcementId, userId });
  }
}
