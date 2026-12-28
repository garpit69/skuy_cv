import { z } from "zod";
import "dotenv/config";
import { randomBytes } from "node:crypto";

const boolFromEnv = z
  .string()
  .optional()
  .transform((v) => v === "true" || v === "1");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default("file:./dev.db"),
  REDIS_URL: z.string().optional(),
  AUTH_SECRET: z.string().min(32),
  AUTH_PEPPER: z.string().min(32),
  DATA_KEYS: z.string().min(64),
  WEB_ORIGIN: z.string().default("http://localhost:3000"),
  WEB_URL: z.string().default("http://localhost:3000"),
  CORS_ORIGINS: z.string().default(""),
  COOKIE_SECURE: boolFromEnv,
  STORAGE_DIR: z.string().default("./storage"),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().default("Skuy_CV <no-reply@skuycv.id>"),
  EXPORT_MAX_CONCURRENT: z.coerce.number().default(2),
  EXPORT_TIMEOUT_MS: z.coerce.number().default(30_000),
  HIBP_ENABLED: boolFromEnv,
  OPENAI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().optional(),
  AI_MODEL: z.string().default("gpt-4o-mini"),
});

function devSecret(): string {
  const env = process.env;
  const isLocal = env.NODE_ENV !== "production";
  if (!isLocal) return "";
  if (!env.AUTH_SECRET) env.AUTH_SECRET = randomBytes(48).toString("hex");
  if (!env.AUTH_PEPPER) env.AUTH_PEPPER = randomBytes(48).toString("hex");
  if (!env.DATA_KEYS) env.DATA_KEYS = `dev:${randomBytes(32).toString("hex")}`;
  return "dev";
}

devSecret();

export const config = envSchema.parse(process.env);

export const isProd = config.NODE_ENV === "production";
export const corsOrigins = [
  config.WEB_ORIGIN,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  ...config.CORS_ORIGINS.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];
