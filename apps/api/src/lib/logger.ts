import pino from "pino";
import { isProd } from "../config.js";

export const logger = pino({
  level: isProd ? "info" : "debug",
  ...(isProd ? {} : { transport: { target: "pino-pretty", options: { colorize: true } } }),
  redact: {
    paths: [
      "password",
      "token",
      "refreshToken",
      "code",
      "authorization",
      "*.password",
      "*.token",
      "*.code",
    ],
    censor: "[REDACTED]",
  },
});
