import Redis from "ioredis";
import { config } from "../config.js";
import { logger } from "./logger.js";

let redis: Redis | null = null;

export function initRedis(): Redis | null {
  if (!config.REDIS_URL) {
    logger.warn("REDIS_URL tidak diatur — fallback penyimpanan memori (khusus development)");
    return null;
  }
  try {
    redis = new Redis(config.REDIS_URL, {
      maxRetriesPerRequest: 2,
      lazyConnect: false,
    });
    redis.on("error", (err) => logger.error({ err }, "redis error"));
    logger.info("Redis terhubung");
  } catch (err) {
    logger.error({ err }, "Gagal koneksi Redis, lanjut dengan memori");
    redis = null;
  }
  return redis;
}

export function getRedis(): Redis | null {
  return redis;
}

export async function closeRedis(): Promise<void> {
  if (redis) await redis.quit().catch(() => undefined);
}
