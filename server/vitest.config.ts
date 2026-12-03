import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    env: {
      LOG_LEVEL: "silent",
      // Satisfy env.ts. Tests that need a database start their own in-memory one (helpers/db.ts).
      MONGO_URI: "mongodb://127.0.0.1:1/unused",
      JWT_ACCESS_SECRET: "test-only-jwt-access-secret-not-for-real-use",
    },
  },
});
