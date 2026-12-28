import { createServer } from "node:http";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { initRedis, closeRedis } from "./lib/redis.js";
import { prisma } from "./lib/prisma.js";
import { createApp } from "./app.js";
import { setupSocket, closeSocket } from "./ws/index.js";
import { cleanupExpired } from "./modules/auth.service.js";
import { closeExportBrowser, ensureStorageDir } from "./modules/export.service.js";

async function main(): Promise<void> {
  ensureStorageDir();
  initRedis();
  const app = createApp();
  const httpServer = createServer(app);
  setupSocket(httpServer);

  httpServer.listen(config.PORT, () => {
    logger.info(
      `Skuy_CV API berjalan di http://localhost:${config.PORT} (mode ${config.NODE_ENV})`,
    );
    logger.info(`WebSocket tersedia di ws://localhost:${config.PORT}/ws`);
  });

  const cleanupTimer = setInterval(() => {
    cleanupExpired().catch((err) => logger.error({ err }, "cleanup gagal"));
  }, 60 * 60_000);
  cleanupTimer.unref();

  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ signal }, "mematikan server…");
    clearInterval(cleanupTimer);
    await closeSocket();
    await closeExportBrowser();
    httpServer.close();
    await closeRedis();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    logger.error({ reason }, "unhandledRejection");
  });
}

main().catch((err) => {
  logger.error({ err }, "gagal memulai server");
  process.exit(1);
});
