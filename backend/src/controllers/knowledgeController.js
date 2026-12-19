import * as Knowledge from "../services/knowledgeService.js";

const fail = (res, err, fallback) =>
  res.status(err.statusCode || 500).json({ success: false, message: err.statusCode ? err.message : fallback });

/** POST /knowledge/documents (multipart: file, title, department_id?, asset_id?) — quản trị viên / quản lý của workspace. */
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Chưa chọn tệp" });
    const title = String(req.body.title || req.file.originalname).trim();
    const num = (v) => (v === undefined || v === null || v === "" ? null : Number(v));
    const departmentId = num(req.body.department_id);
    const assetId = num(req.body.asset_id);
    if ([departmentId, assetId].some((v) => v !== null && !Number.isInteger(v))) {
      return res.status(400).json({ success: false, message: "Phòng ban hoặc thiết bị không hợp lệ" });
    }
    const { doc } = await Knowledge.createUpload({ workspaceId: req.workspaceId, userId: req.user.user_id, title, departmentId, assetId, file: req.file });
    res.status(202).json({ success: true, data: doc });
  } catch (err) {
    console.error("[knowledge] upload:", err.message);
    fail(res, err, "Không nạp được tài liệu");
  }
};

export const listDocuments = async (req, res) => {
  try {
    res.json({ success: true, data: await Knowledge.listDocuments(req.workspaceId) });
  } catch (err) {
    fail(res, err, "Không tải được kho tri thức");
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ success: false, message: "Mã tài liệu không hợp lệ" });
    const ok = await Knowledge.deleteDocument(req.workspaceId, id);
    if (!ok) return res.status(404).json({ success: false, message: "Không tìm thấy tài liệu" });
    res.json({ success: true });
  } catch (err) {
    fail(res, err, "Không xóa được tài liệu");
  }
};

/** POST /knowledge/sync-incidents — đưa sự cố đã ghi nguyên nhân/cách sửa vào kho. */
export const syncIncidents = async (req, res) => {
  try {
    res.json({ success: true, data: await Knowledge.syncIncidents(req.workspaceId) });
  } catch (err) {
    fail(res, err, "Không đồng bộ được lịch sử sửa chữa");
  }
};

/** POST /knowledge/search { query, asset_code? } — mọi thành viên, chỉ trong phạm vi quyền của họ. */
export const searchKnowledge = async (req, res) => {
  try {
    const query = String(req.body.query || "").trim();
    if (!query || query.length > 1000) return res.status(400).json({ success: false, message: "Câu hỏi trống hoặc quá dài" });
    const result = await Knowledge.search({ userId: req.user.user_id, workspaceId: req.workspaceId, query, assetCode: req.body.asset_code || null });
    res.json({ success: true, data: result });
  } catch (err) {
    fail(res, err, "Không tìm được trong kho tri thức");
  }
};

const card = (s) => ({
  doc_id: s.docId,
  title: s.title,
  heading: s.heading,
  source_type: s.sourceType,
  incident_id: s.incidentId,
  same_asset: s.assetMatch,
  excerpt: s.content.slice(0, 600),
});

/** POST /knowledge/similar { query, asset_code? } — lúc báo sự cố: sự cố đã sửa giống vậy + SOP liên quan, lọc theo quyền người hỏi. */
export const similarIncidents = async (req, res) => {
  try {
    const query = String(req.body.query || "").trim();
    if (query.length < 3 || query.length > 1000) return res.status(400).json({ success: false, message: "Mô tả trống hoặc quá dài" });
    const r = await Knowledge.similar({ userId: req.user.user_id, workspaceId: req.workspaceId, query, assetCode: req.body.asset_code || null });
    res.json({ success: true, data: { incidents: r.incidents.map(card), documents: r.documents.map(card) } });
  } catch (err) {
    fail(res, err, "Không tìm được gợi ý");
  }
};
