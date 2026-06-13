import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "@lifeos/shared-types": path.resolve(
        __dirname,
        "../../packages/shared-types/src/index.ts",
      ),
    },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["lib/scoring/**/*.ts"],
      // barrel re-exports and type-only modules contain no executable logic
      exclude: ["lib/scoring/index.ts", "lib/scoring/types.ts"],
      thresholds: {
        // CLAUDE.md: scoring engine requires 100% coverage
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
