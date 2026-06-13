import { MockRepo } from "./mock-repo";
import { PrismaRepo } from "./prisma-repo";
import type { Repo } from "./repository";

export { DEMO_USER_ID } from "./mock-repo";
export type {
  Repo,
  StoredCredential,
  StoredInsight,
  StoredMemorySummary,
} from "./repository";

export function isMockMode(): boolean {
  return process.env.MOCK_DATA === "true" || !process.env.DATABASE_URL;
}

let repo: Repo | null = null;

export function getRepo(): Repo {
  if (!repo) {
    repo = isMockMode() ? new MockRepo() : new PrismaRepo();
  }
  return repo;
}
