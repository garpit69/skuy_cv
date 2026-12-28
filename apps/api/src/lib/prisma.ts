import { PrismaClient } from "@prisma/client";
import { config, isProd } from "../config.js";
import { logger } from "./logger.js";

const prismaLogger = logger.child({ module: "prisma" });

export const prisma = new PrismaClient({
  log: isProd
    ? ["error"]
    : [
        { emit: "event", level: "error" },
        { emit: "event", level: "warn" },
      ],
});

if (!isProd) {
  prisma.$on("error" as never, (e: unknown) => {
    prismaLogger.error(e);
  });
}

export function databaseFlavor(): "sqlite" | "postgres" {
  return config.DATABASE_URL.startsWith("file:") ? "sqlite" : "postgres";
}
