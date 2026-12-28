import { Router } from "express";
import { ZodError, z } from "zod";
import { asyncHandler, ApiError, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";
import { prisma } from "../lib/prisma.js";
import { anonymizeIp } from "../lib/crypto.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import { broadcastAdminEvent } from "../ws/index.js";
import {
  renderCvDocx,
  renderCvPdf,
  renderCvTxt,
  PdfRendererUnavailableError,
  safeFileName,
} from "./export.service.js";
import { cvDataSchema, cvThemeSchema, sanitizeSectionOrder } from "@skuy-cv/shared";

export const exportRouter = Router({ mergeParams: true });
exportRouter.use(requireAuth);

const exportLimiter = limiter({
  windowMs: 60_000,
  max: 10,
  name: "export",
  keyFn: (req) => `export:${req.user!.id}`,
});

const exportSchema = z
  .object({ format: z.enum(["pdf", "txt", "docx"]) })
  .strict();

exportRouter.post(
  "/",
  exportLimiter,
  validate(exportSchema),
  asyncHandler(async (req, res) => {
    let stage = "load_cv";
    try {
      const cv = await prisma.cv.findFirst({
        where: { id: req.params.id, userId: req.user!.id, archived: false },
      });
      if (!cv) throw new ApiError(404, "NOT_FOUND", "CV tidak ditemukan");

      stage = "validate_cv";
      const data = cvDataSchema.parse(cv.data);
      const theme = cvThemeSchema.parse(cv.theme);
      const sectionOrder = sanitizeSectionOrder(
        Array.isArray(cv.sectionOrder) ? (cv.sectionOrder as string[]) : [],
        data,
      );
      const hidden = Array.isArray(cv.hidden) ? (cv.hidden as string[]) : [];
      const input = {
        templateId: theme.templateId,
        data,
        theme,
        sectionOrder,
        hidden,
        userId: req.user!.id,
      };
      const fileName = safeFileName(cv.title);

      await prisma.auditLog
        .create({
          data: {
            userId: req.user!.id,
            action: "CV_EXPORTED",
            ip: anonymizeIp(req.ip),
            meta: { cvId: cv.id, format: req.body.format },
          },
        })
        .catch((err) => logger.error({ err, userId: req.user!.id, cvId: cv.id }, "gagal menulis audit log ekspor"));
      broadcastAdminEvent("admin:refresh", { reason: "export" });

      if (req.body.format === "pdf") {
        stage = "render_pdf";
        let pdf: Buffer;
        try {
          pdf = await renderCvPdf(input);
        } catch (error) {
          if (error instanceof PdfRendererUnavailableError) {
            throw new ApiError(
              503,
              "PDF_RENDERER_UNAVAILABLE",
              "Renderer PDF belum siap. Instal Chromium dengan `npx playwright install chromium` atau pasang Google Chrome/Microsoft Edge di server.",
            );
          }
          throw error;
        }
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${fileName}.pdf"`);
        res.send(pdf);
        return;
      }

      if (req.body.format === "docx") {
        stage = "render_docx";
        const docx = await renderCvDocx(input);
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        );
        res.setHeader("Content-Disposition", `attachment; filename="${fileName}.docx"`);
        res.send(docx);
        return;
      }

      stage = "render_txt";
      const txt = renderCvTxt(input);
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}.txt"`);
      res.send(txt);
    } catch (error) {
      if (error instanceof ApiError || error instanceof ZodError) throw error;

      logger.error(
        { err: error, stage, cvId: req.params.id, format: req.body.format },
        "ekspor CV gagal",
      );
      const detail =
        config.NODE_ENV === "development" && error instanceof Error
          ? `: ${error.message.slice(0, 300)}`
          : "";
      throw new ApiError(
        500,
        "EXPORT_FAILED",
        `Ekspor ${req.body.format.toUpperCase()} gagal pada tahap ${stage}${detail}`,
      );
    }
  }),
);
