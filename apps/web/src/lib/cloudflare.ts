import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createDb } from "@cloudflare-saas/db";

export function getDb() {
  const { env } = getCloudflareContext();
  if (!env.DB) {
    throw new Error("D1 database binding DB is not configured");
  }
  return createDb(env.DB);
}

export function getEnv() {
  return getCloudflareContext().env as CloudflareEnv;
}
