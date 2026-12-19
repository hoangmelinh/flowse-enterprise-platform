import { Router } from "express";
import {
  getIncidents,
  getIncidentById,
  reportIncident,
  requestParts,
  deleteIncident,
  getDowntimeStats,
  analyzeEvidence,
  reopenIncident,
  assignTechnician,
  appendEvidence,
} from "../controllers/incidentController.js";
import { requireTaskManager, requireTaskMember, requireTaskRoles, resolveWorkspaceMembership, taskOfIncident } from "../middlewares/roleMiddlewares.js";

const router = Router();

router.get("/stats/downtime-mttr", resolveWorkspaceMembership, getDowntimeStats);
router.post("/analyze-evidence", analyzeEvidence);
router.get("/", getIncidents);
router.get("/:id", requireTaskMember(taskOfIncident), getIncidentById);
router.post("/", reportIncident);
router.post("/:id/assign", requireTaskManager(taskOfIncident), assignTechnician);
router.post("/:id/evidence", requireTaskMember(taskOfIncident), appendEvidence);
router.post("/:id/reopen", requireTaskRoles(taskOfIncident, ["manager", "reporter"], "Chỉ người báo sự cố hoặc quản lý mới mở lại được."), reopenIncident);
router.post("/:id/request-parts", requireTaskRoles(taskOfIncident, ["manager", "technician"], "Chỉ kỹ thuật viên được giao hoặc quản lý mới xin vật tư cho sự cố này."), requestParts);
router.delete("/:id", requireTaskManager(taskOfIncident), deleteIncident);

export default router;
