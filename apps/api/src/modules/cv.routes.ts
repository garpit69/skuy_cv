import { Router } from "express";
import { z } from "zod";
import { asyncHandler, ok, validate } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { limiter } from "../middleware/rateLimit.js";
import * as cvService from "./cv.service.js";
import type { Request } from "express";

export const cvRouter = Router();
cvRouter.use(requireAuth);

cvRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    ok(res, { cvs: await cvService.listCvs(req.user!.id) });
  }),
);

cvRouter.get(
  "/archived",
  asyncHandler(async (req, res) => {
    ok(res, { cvs: await cvService.listCvs(req.user!.id, true) });
  }),
);

cvRouter.post(
  "/",
  limiter({ windowMs: 60_000, max: 20, name: "cv-create" }),
  validate(cvService.createCvSchema),
  asyncHandler(async (req, res) => {
    const cv = await cvService.createCv(req.user!.id, req.body, req as Request);
    ok(res, cv, 201);
  }),
);

cvRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.getCv(req.params.id, req.user!.id));
  }),
);

cvRouter.patch(
  "/:id",
  limiter({ windowMs: 60_000, max: 240, name: "cv-update", keyFn: (req) => `cv-update:${req.user!.id}` }),
  validate(cvService.updateCvSchema),
  asyncHandler(async (req, res) => {
    const result = await cvService.saveCvUpdate(req.user!.id, req.params.id, req.body, req);
    if (!result.ok) {
      res.status(409).json({
        ok: false,
        error: { code: "REVISION_CONFLICT", message: "CV diubah dari perangkat lain" },
        data: result,
      });
      return;
    }
    ok(res, { revision: result.revision });
  }),
);

cvRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.deleteCv(req.user!.id, req.params.id, req));
  }),
);

cvRouter.post(
  "/:id/duplicate",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.duplicateCv(req.user!.id, req.params.id, req), 201);
  }),
);

cvRouter.patch(
  "/:id/archive",
  validate(z.object({ archived: z.boolean() }).strict()),
  asyncHandler(async (req, res) => {
    ok(res, await cvService.archiveCv(req.user!.id, req.params.id, req.body.archived, req));
  }),
);

cvRouter.get(
  "/:id/versions",
  asyncHandler(async (req, res) => {
    ok(res, { versions: await cvService.listVersions(req.user!.id, req.params.id) });
  }),
);

cvRouter.post(
  "/:id/versions",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.snapshotVersion(req.user!.id, req.params.id, req), 201);
  }),
);

cvRouter.post(
  "/:id/versions/:versionId/restore",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.restoreVersion(req.user!.id, req.params.id, req.params.versionId, req));
  }),
);

cvRouter.get(
  "/:id/share",
  asyncHandler(async (req, res) => {
    ok(res, await cvService.getShare(req.user!.id, req.params.id));
  }),
);

cvRouter.patch(
  "/:id/share",
  validate(cvService.shareSchema),
  asyncHandler(async (req, res) => {
    ok(res, await cvService.updateShare(req.user!.id, req.params.id, req.body, req));
  }),
);
