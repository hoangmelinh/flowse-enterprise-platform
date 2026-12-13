import { Router } from "express";
import {
  getInspectionTemplates,
  getInspectionById,
  getAssetChecklist,
  submitInspection,
  createInspectionTemplate,
  updateInspectionTemplate,
  getInspectionRuns,
} from "../controllers/inspectionController.js";
import { assetWorkspace, requireAdmin, requireAssetMember, requireWorkspaceGovernance, resolveWorkspaceMembership } from "../middlewares/roleMiddlewares.js";

const ownAsset = requireAssetMember((req) => assetWorkspace(req.params.assetId ?? req.body?.assetId));

const router = Router();

router.get("/templates", resolveWorkspaceMembership, getInspectionTemplates);
router.post("/templates", requireAdmin((req) => assetWorkspace(req.body?.asset_id)), createInspectionTemplate);
router.put("/templates/:id", requireWorkspaceGovernance(["admin"], { requireExplicitWorkspace: true }), updateInspectionTemplate);
router.get("/runs", resolveWorkspaceMembership, requireWorkspaceGovernance(["admin", "manager"], { requireExplicitWorkspace: true }), getInspectionRuns);
router.get("/asset/:assetId/checklist", ownAsset, getAssetChecklist);
router.get("/assets/:assetId/checklist", ownAsset, getAssetChecklist);
router.get("/:id", resolveWorkspaceMembership, getInspectionById);
router.post("/submit", ownAsset, submitInspection);
router.post("/:id/submit", ownAsset, submitInspection);

export default router;
