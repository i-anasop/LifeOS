import type {
  DailyEntry,
  DailyEntryInput,
  InsightType,
  ProfileUpdate,
  SessionUser,
  UserSettings,
} from "@lifeos/shared-types";
import type { RequestGeo } from "@/lib/geo";

export interface AdminUserRecord {
  id: string;
  email: string;
  displayName: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  hasPasskey: boolean;
  daysLogged: number;
}

export interface FeedbackRecord {
  id: string;
  userId: string;
  email: string;
  displayName: string | null;
  message: string;
  page: string | null;
  createdAt: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  /** Empty means the note is for everyone. */
  audienceUserIds: string[];
}

export interface VisibleAnnouncement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface StoredInsight {
  id: string;
  insightType: InsightType;
  contentEncrypted: Buffer;
  dailyEntryId: string | null;
  entryDate: string | null;
  createdAt: string;
}

export interface StoredMemorySummary {
  id: string;
  periodType: "weekly" | "monthly";
  periodStart: string;
  periodEnd: string;
  summaryEncrypted: Buffer;
  createdAt: string;
}

export interface StoredCredential {
  id: string;
  userId: string;
  publicKey: Buffer;
  counter: number;
  transports: string | null;
}

/**
 * Data-access boundary. Two implementations:
 * - PrismaRepo (Postgres + pgvector) for real deployments
 * - MockRepo (in-memory, seeded) for UI development without a database
 */
export interface Repo {
  readonly kind: "prisma" | "mock";

  // users
  getUserById(id: string): Promise<SessionUser | null>;
  getUserByEmail(email: string): Promise<SessionUser | null>;
  createUser(
    email: string,
    encryptionSalt: string,
    timezone: string,
  ): Promise<SessionUser>;
  deleteUser(id: string): Promise<void>;
  updateProfile(id: string, patch: ProfileUpdate): Promise<SessionUser>;
  /** User-authored "about me" for the AI (encrypted blob). */
  getAbout(id: string): Promise<Buffer | null>;
  saveAbout(id: string, about: Buffer | null): Promise<void>;
  /** All user ids — used by background jobs (weekly/monthly/correlation crons). */
  listUserIds(): Promise<string[]>;

  // settings
  getSettings(userId: string): Promise<UserSettings>;
  updateSettings(
    userId: string,
    patch: Partial<UserSettings>,
  ): Promise<UserSettings>;

  // entries
  upsertEntry(
    userId: string,
    input: DailyEntryInput,
    dailyScore: number | null,
  ): Promise<DailyEntry>;
  getEntry(userId: string, date: string): Promise<DailyEntry | null>;
  getEntries(userId: string, from: string, to: string): Promise<DailyEntry[]>;

  // AI insights (content stored encrypted — never plaintext)
  saveInsight(
    userId: string,
    insightType: InsightType,
    contentEncrypted: Buffer,
    dailyEntryId?: string | null,
  ): Promise<string>;
  getInsights(userId: string, limit: number): Promise<StoredInsight[]>;
  getInsightForEntry(
    userId: string,
    dailyEntryId: string,
  ): Promise<StoredInsight | null>;

  // AI memory: rolling summaries (encrypted) + optional 768-dim embedding
  saveMemorySummary(
    userId: string,
    periodType: "weekly" | "monthly",
    periodStart: string,
    periodEnd: string,
    summaryEncrypted: Buffer,
    embedding: number[] | null,
  ): Promise<string>;
  getMemorySummaries(
    userId: string,
    periodType: "weekly" | "monthly" | null,
    limit: number,
  ): Promise<StoredMemorySummary[]>;
  /** Semantic search over summaries (pgvector cosine; in-memory for mock). */
  searchMemorySummaries(
    userId: string,
    queryEmbedding: number[],
    limit: number,
  ): Promise<StoredMemorySummary[]>;

  // AI memory: long-term profile (single evolving encrypted doc)
  getProfile(userId: string): Promise<Buffer | null>;
  saveProfile(userId: string, profileEncrypted: Buffer): Promise<void>;

  // insights by type (for review/correlation feeds)
  getInsightsByType(
    userId: string,
    insightType: InsightType,
    limit: number,
  ): Promise<StoredInsight[]>;

  // passkey credentials
  getCredentialsForUser(userId: string): Promise<StoredCredential[]>;
  getCredential(id: string): Promise<StoredCredential | null>;
  saveCredential(credential: StoredCredential): Promise<void>;
  updateCredentialCounter(id: string, counter: number): Promise<void>;

  // data ownership
  exportAll(userId: string): Promise<Record<string, unknown>>;

  /** Sign-in presence. Must not create, delete, or rewrite diary rows. */
  recordPresence(
    userId: string,
    geo: RequestGeo,
    signup: boolean,
  ): Promise<void>;
  listAdminUsers(): Promise<AdminUserRecord[]>;
  createFeedback(userId: string, message: string, page: string | null): Promise<void>;
  listFeedback(): Promise<FeedbackRecord[]>;
  createAnnouncement(
    authorId: string | null,
    title: string,
    body: string,
    audienceUserIds: string[],
  ): Promise<void>;
  listAnnouncements(): Promise<AnnouncementRecord[]>;
  listVisibleAnnouncements(userId: string): Promise<VisibleAnnouncement[]>;
  dismissAnnouncement(userId: string, announcementId: string): Promise<void>;
}
