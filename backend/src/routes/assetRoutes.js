import { Router } from "express";
import {
  getAssets,
  getAssetById,
  resolveQrContext,
  createAsset,
  updateAsset,
  getAssetHealthRecord,
  rotateAssetQr,
  explainAsset,
} from "../controllers/assetController.js";
import { assetWorkspace, assetWorkspaceByQr, departmentWorkspace, requireAdmin, requireAssetMember, resolveWorkspaceMembership } from "../middlewares/roleMiddlewares.js";
import { aiChatLimiter } from "../middlewares/rateLimitMiddleware.js";

// Thiết bị chỉ hiện với thành viên công ty sở hữu nó
const ownAsset = requireAssetMember((req) => assetWorkspace(req.params.id));

const router = Router();

router.get("/resolve", requireAssetMember((req) => assetWorkspaceByQr(req.query.token, req.query.code)), resolveQrContext);
router.get("/", resolveWorkspaceMembership, getAssets);
router.get("/:id/health-record", ownAsset, getAssetHealthRecord);
router.get("/:id", ownAsset, getAssetById);
router.post("/:id/ai-insight", ownAsset, aiChatLimiter, explainAsset);
router.post("/:id/rotate-qr", requireAdmin((req) => assetWorkspace(req.params.id)), rotateAssetQr);
router.put("/:id", requireAdmin((req) => assetWorkspace(req.params.id)), updateAsset);
router.post("/", requireAdmin((req) => departmentWorkspace(req.body?.department_id)), createAsset);

export default router;
