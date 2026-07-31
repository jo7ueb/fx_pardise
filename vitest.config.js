import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

export default defineWorkersConfig({
  test: { include: ["test/**/*.test.js"] },
  workers: { wrangler: { configPath: "./wrangler.jsonc" } },
});
