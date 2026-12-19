import express from "express";
import multer from "multer";
import { deleteDocument, listDocuments, searchKnowledge, similarIncidents, syncIncidents, uploadDocument } from "../controllers/knowledgeController.js";
import { resolveWorkspaceMembership, requireWorkspaceGovernance } from "../middlewares/roleMiddlewares.js";
import { aiChatLimiter } from "../middlewares/rateLimitMiddleware.js";
import { MAX_FILE_BYTES } from "../services/knowledgeText.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_BYTES, files: 1 } });
const govern = requireWorkspaceGovernance(["admin", "manager"], { requireExplicitWorkspace: true });

router.get("/documents", govern, listDocuments);
router.post("/documents", upload.single("file"), govern, uploadDocument);
router.delete("/documents/:id", govern, deleteDocument);
router.post("/sync-incidents", govern, syncIncidents);
router.post("/search", aiChatLimiter, resolveWorkspaceMembership, searchKnowledge);
router.post("/similar", aiChatLimiter, resolveWorkspaceMembership, similarIncidents);

export default router;
