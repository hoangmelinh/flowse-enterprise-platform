// Kho tri thức nội bộ (RAG): nạp tài liệu, đưa sự cố đã sửa vào kho, tìm kết hợp ngữ nghĩa + từ khóa có lọc quyền.
import con from "../config/connect.js";
import Department from "../models/Department.js";
import { embedPassages, embedQuery } from "./embeddingService.js";
import { RRF_K, chunkPages, extractPages, foldAccents, fuseRankings, isConfident, termCoverage, toTsQuery } from "./knowledgeText.js";

const CANDIDATES = 30;
// Ngưỡng gợi ý lúc báo sự cố (thang cosine của multilingual-e5-small); chỉnh lại khi có thêm dữ liệu thật
const SIMILAR_SAME_ASSET = Number(process.env.RAG_SIMILAR_SAME_ASSET) || 0.82;
const SIMILAR_ANY_ASSET = Number(process.env.RAG_SIMILAR_ANY_ASSET) || 0.88;
let vectorColumn = null;
/** Có cột pgvector (migration 017 tạo khi DB có extension vector) thì tìm bằng HNSW, không thì tính cosine trong Node. */
const hasVector = () => {
  vectorColumn ??= con
    .query(`SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'knowledge_chunks' AND column_name = 'embedding_v'`)
    .then((r) => r.rowCount > 0)
    .catch(() => false);
  return vectorColumn;
};

const dot = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s; // vector đã chuẩn hóa nên tích vô hướng = cosine
};

/** Phạm vi người dùng được đọc: đúng một workspace họ là thành viên; không phải admin thì chỉ phòng ban của mình + tài liệu chung. */
export async function resolveScope(userId, requestedWorkspaceId = null) {
  const ws = await con.query(
    `SELECT workspace_id FROM workspace_members WHERE user_id = $1 AND deleted_at IS NULL ORDER BY workspace_id`,
    [userId]
  );
  const ids = ws.rows.map((r) => r.workspace_id);
  const workspaceId = requestedWorkspaceId ? Number(requestedWorkspaceId) : ids[0];
  if (!workspaceId || !ids.includes(workspaceId)) return null;
  const departmentIds = await Department.getAccessibleDepartmentIds(userId, null, workspaceId);
  // Tổ bảo trì (covers_all_assets): thêm tài liệu GẮN VỚI MÁY của các phòng ban khác; tài liệu riêng không gắn máy vẫn không thấy
  const assetDepts = departmentIds === null ? null : await Department.getAssetScopeDepartmentIds(userId, null, workspaceId);
  const assetDepartmentIds = assetDepts && assetDepts.length > departmentIds.length ? assetDepts.map(Number) : null;
  return { workspaceId, departmentIds, assetDepartmentIds }; // departmentIds null = admin, đọc hết trong workspace
}

// assetDepts là số nguyên lấy từ DB (đã Number) nên ghép thẳng vào SQL được
const SCOPE_SQL = (ws, depts, assetDepts = null) =>
  `c.workspace_id = ${ws} AND (${depts}::int[] IS NULL OR c.department_id IS NULL OR c.department_id = ANY(${depts}::int[])${
    assetDepts?.length ? ` OR (c.asset_id IS NOT NULL AND c.department_id = ANY(ARRAY[${assetDepts.map(Number).join(",")}]::int[]))` : ""
  })`;

async function insertChunks(client, doc, chunks, titleForEmbedding) {
  const vectors = await embedPassages(chunks.map((c) => [titleForEmbedding, c.heading, c.content].filter(Boolean).join("\n")));
  const withVector = await hasVector();
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const searchable = foldAccents([titleForEmbedding, c.heading, c.content].filter(Boolean).join(" "));
    const params = [doc.doc_id, doc.workspace_id, doc.department_id, doc.asset_id, i, c.heading, c.page, c.content, vectors[i], searchable];
    await client.query(
      withVector
        ? `INSERT INTO knowledge_chunks (doc_id, workspace_id, department_id, asset_id, chunk_index, heading, page, content, embedding, tsv, embedding_v)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,to_tsvector('simple', $10),$11::vector)`
        : `INSERT INTO knowledge_chunks (doc_id, workspace_id, department_id, asset_id, chunk_index, heading, page, content, embedding, tsv)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,to_tsvector('simple', $10))`,
      withVector ? [...params, JSON.stringify(vectors[i])] : params
    );
  }
}

/** Thay toàn bộ đoạn của một tài liệu trong một transaction: lỗi giữa chừng thì không để lại nửa tài liệu. */
async function replaceChunks(doc, chunks, titleForEmbedding) {
  const client = await con.connect();
  try {
    await client.query("BEGIN");
    await client.query(`DELETE FROM knowledge_chunks WHERE doc_id = $1`, [doc.doc_id]);
    await insertChunks(client, doc, chunks, titleForEmbedding);
    await client.query(
      `UPDATE knowledge_documents SET status = 'READY', error = NULL, chunk_count = $2, updated_at = CURRENT_TIMESTAMP WHERE doc_id = $1`,
      [doc.doc_id, chunks.length]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Tạo bản ghi tài liệu ngay (PROCESSING) rồi đọc, chia đoạn, embed ở nền; client xem trạng thái qua danh sách. */
export async function createUpload({ workspaceId, userId, title, departmentId = null, assetId = null, file }) {
  if (assetId) {
    const a = await con.query(`SELECT 1 FROM assets WHERE asset_id = $1 AND workspace_id = $2`, [assetId, workspaceId]);
    if (!a.rowCount) throw Object.assign(new Error("Thiết bị không thuộc nơi làm việc này"), { statusCode: 400 });
  }
  if (departmentId) {
    const d = await con.query(`SELECT 1 FROM departments WHERE department_id = $1 AND workspace_id = $2`, [departmentId, workspaceId]);
    if (!d.rowCount) throw Object.assign(new Error("Phòng ban không thuộc nơi làm việc này"), { statusCode: 400 });
  }
  // Đọc tệp trước khi lưu để báo ngay định dạng không hỗ trợ
  const pages = await extractPages(file.buffer, file.originalname, file.mimetype);
  const res = await con.query(
    `INSERT INTO knowledge_documents (workspace_id, department_id, asset_id, title, source_type, file_name, mime_type, created_by)
     VALUES ($1,$2,$3,$4,'UPLOAD',$5,$6,$7) RETURNING *`,
    [workspaceId, departmentId, assetId, title.slice(0, 255), file.originalname.slice(0, 255), file.mimetype, userId]
  );
  const doc = res.rows[0];
  const chunks = chunkPages(pages);
  // processing: script seed chờ được; API trả ngay 202 còn client xem trạng thái qua danh sách
  const processing = new Promise((resolve) => setImmediate(resolve))
    .then(() => (chunks.length ? replaceChunks(doc, chunks, doc.title) : Promise.reject(new Error("Tệp không có chữ đọc được (PDF scan cần OCR trước)"))))
    .then(() => "READY")
    .catch((err) =>
      con
        .query(`UPDATE knowledge_documents SET status = 'FAILED', error = $2, updated_at = CURRENT_TIMESTAMP WHERE doc_id = $1`, [doc.doc_id, String(err.message).slice(0, 500)])
        .then(() => "FAILED")
    )
    .catch((err) => {
      console.error("[RAG] Không cập nhật được trạng thái tài liệu:", err.message);
      return "FAILED";
    });
  return { doc, processing };
}

/**
 * Sự cố có nguyên nhân / cách sửa thành một tài liệu tri thức: AI học từ chính lịch sử sửa của nhà máy.
 * Gọi lại khi kỹ thuật viên sửa nội dung thì ghi đè; sự cố chưa có nguyên nhân lẫn cách sửa thì bỏ qua.
 */
export async function indexIncident(incidentId) {
  const r = await con.query(
    `SELECT inc.incident_id, inc.symptom, inc.root_cause, inc.resolution, inc.downtime_minutes, inc.resolved_at, inc.created_at,
            t.name AS task_name, COALESCE(a.department_id, t.department_id) AS department_id, a.asset_id, a.asset_code, a.name AS asset_name,
            sp.workspace_id
     FROM incidents inc
     JOIN tasks t ON t.task_id = inc.task_id
     JOIN lists l ON l.list_id = t.list_id
     JOIN spaces sp ON sp.space_id = l.space_id
     LEFT JOIN assets a ON a.asset_id = inc.asset_id
     WHERE inc.incident_id = $1`,
    [incidentId]
  );
  const i = r.rows[0];
  if (!i || !(i.root_cause || i.resolution)) return null;
  const title = `Sự cố #${i.incident_id}${i.asset_code ? ` · ${i.asset_code}` : ""}: ${i.task_name}`.slice(0, 255);
  const when = new Date(i.resolved_at || i.created_at).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const content = [
    i.asset_code ? `Thiết bị: ${i.asset_code} (${i.asset_name})` : null,
    `Ngày: ${when}`,
    i.symptom ? `Hiện tượng: ${i.symptom}` : null,
    i.root_cause ? `Nguyên nhân: ${i.root_cause}` : null,
    i.resolution ? `Cách xử lý: ${i.resolution}` : null,
    i.downtime_minutes ? `Thời gian dừng máy: ${i.downtime_minutes} phút` : null,
  ].filter(Boolean).join("\n");

  const up = await con.query(
    `INSERT INTO knowledge_documents (workspace_id, department_id, asset_id, title, source_type, source_ref, status)
     VALUES ($1,$2,$3,$4,'INCIDENT',$5,'PROCESSING')
     ON CONFLICT (source_ref) WHERE source_type = 'INCIDENT'
     DO UPDATE SET title = EXCLUDED.title, department_id = EXCLUDED.department_id, asset_id = EXCLUDED.asset_id, updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [i.workspace_id, i.department_id, i.asset_id, title, i.incident_id]
  );
  await replaceChunks(up.rows[0], [{ heading: null, page: null, content }], title);
  return up.rows[0];
}

/** Đưa các sự cố đã ghi nguyên nhân/cách sửa nhưng chưa có trong kho (hoặc đã sửa sau lần nạp) vào kho. */
export async function syncIncidents(workspaceId) {
  const r = await con.query(
    `SELECT inc.incident_id
     FROM incidents inc
     JOIN tasks t ON t.task_id = inc.task_id
     JOIN lists l ON l.list_id = t.list_id
     JOIN spaces sp ON sp.space_id = l.space_id
     LEFT JOIN knowledge_documents kd ON kd.source_type = 'INCIDENT' AND kd.source_ref = inc.incident_id
     WHERE sp.workspace_id = $1 AND (inc.root_cause IS NOT NULL OR inc.resolution IS NOT NULL)
       AND (kd.doc_id IS NULL OR kd.status <> 'READY')`,
    [workspaceId]
  );
  let indexed = 0;
  for (const { incident_id } of r.rows) {
    if (await indexIncident(incident_id)) indexed++;
  }
  return { indexed, pending: r.rowCount };
}

/**
 * Tìm đoạn liên quan trong phạm vi quyền của người hỏi.
 * Trả sources (S1..Sn) kèm confident=false khi không đoạn nào đủ gần, để AI nói "không có trong tài liệu" thay vì bịa.
 */
export async function search({ userId, workspaceId = null, query, assetCode = null, limit = 6, sourceType = null }) {
  if (sourceType && !["UPLOAD", "INCIDENT"].includes(sourceType)) throw new Error("sourceType không hợp lệ");
  const scope = await resolveScope(userId, workspaceId);
  if (!scope || !String(query ?? "").trim()) return { sources: [], confident: false };
  // sourceType đã kiểm theo danh sách trắng ở trên nên ghép thẳng vào SQL được
  const where = SCOPE_SQL("$1", "$2", scope.assetDepartmentIds) + (sourceType ? ` AND EXISTS (SELECT 1 FROM knowledge_documents kd WHERE kd.doc_id = c.doc_id AND kd.source_type = '${sourceType}')` : "");
  const qVec = await embedQuery(String(query).slice(0, 1000));
  const scopeParams = [scope.workspaceId, scope.departmentIds];

  // 1. Theo nghĩa
  let semantic;
  if (await hasVector()) {
    const r = await con.query(
      `SELECT c.chunk_id, 1 - (c.embedding_v <=> $3::vector) AS sim FROM knowledge_chunks c
       WHERE ${where} ORDER BY c.embedding_v <=> $3::vector LIMIT ${CANDIDATES}`,
      [...scopeParams, JSON.stringify(qVec)]
    );
    semantic = r.rows.map((x) => ({ id: Number(x.chunk_id), sim: Number(x.sim) }));
  } else {
    // shortcut: quét toàn bộ embedding của workspace trong Node; ổn tới vài chục nghìn đoạn, nhiều hơn thì bật pgvector (HNSW)
    const r = await con.query(`SELECT c.chunk_id, c.embedding FROM knowledge_chunks c WHERE ${where}`, scopeParams);
    semantic = r.rows
      .map((x) => ({ id: Number(x.chunk_id), sim: dot(qVec, x.embedding) }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, CANDIDATES);
  }

  // 2. Theo từ khóa (bắt chính xác mã máy, mã vật tư như 6204-2RS)
  const tsq = toTsQuery(query);
  const keyword = tsq
    ? (
        await con.query(
          `SELECT c.chunk_id FROM knowledge_chunks c, to_tsquery('simple', $3) q
           WHERE ${where} AND c.tsv @@ q ORDER BY ts_rank_cd(c.tsv, q) DESC LIMIT ${CANDIDATES}`,
          [...scopeParams, tsq]
        )
      ).rows.map((x) => Number(x.chunk_id))
    : [];

  // 3. Hợp nhất; tài liệu gắn đúng máy đang hỏi được cộng thêm như một danh sách xếp hạng riêng
  const lists = [semantic.map((x) => x.id), keyword];
  let assetId = null;
  if (assetCode) {
    const a = await con.query(`SELECT asset_id FROM assets WHERE workspace_id = $1 AND UPPER(asset_code) = UPPER($2)`, [scope.workspaceId, assetCode]);
    assetId = a.rows[0]?.asset_id ?? null;
  }
  const fused = fuseRankings(lists).slice(0, limit * 2);
  if (!fused.length) return { sources: [], confident: false };

  const rows = (
    await con.query(
      `SELECT c.chunk_id, c.doc_id, c.heading, c.page, c.content, c.asset_id, d.title, d.source_type, d.source_ref, d.file_name
       FROM knowledge_chunks c JOIN knowledge_documents d ON d.doc_id = c.doc_id
       WHERE c.chunk_id = ANY($1::bigint[]) AND ${SCOPE_SQL("$2", "$3", scope.assetDepartmentIds)}`,
      [fused.map(([id]) => id), ...scopeParams]
    )
  ).rows;
  const byId = new Map(rows.map((r) => [Number(r.chunk_id), r]));
  const simOf = new Map(semantic.map((x) => [x.id, x.sim]));

  const ranked = fused
    .map(([id, s]) => ({ row: byId.get(id), score: s + (assetId && byId.get(id)?.asset_id === assetId ? 1 / RRF_K : 0) }))
    .filter((x) => x.row)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const sources = ranked.map(({ row, score }, n) => ({
    id: `S${n + 1}`,
    chunkId: Number(row.chunk_id),
    docId: row.doc_id,
    title: row.title,
    heading: row.heading,
    page: row.page,
    sourceType: row.source_type,
    incidentId: row.source_type === "INCIDENT" ? row.source_ref : null,
    assetMatch: Boolean(assetId && row.asset_id === assetId),
    fileName: row.file_name,
    content: row.content,
    score: Number(score.toFixed(5)),
    similarity: simOf.has(Number(row.chunk_id)) ? Number(simOf.get(Number(row.chunk_id)).toFixed(3)) : null,
    coverage: Number(termCoverage(query, [row.title, row.heading, row.content].join(" ")).toFixed(2)),
  }));
  return { sources, confident: isConfident(sources) };
}

const onePerDoc = (sources) => sources.filter((s, i) => sources.findIndex((x) => x.docId === s.docId) === i);

/**
 * Gợi ý lúc báo sự cố: sự cố đã sửa giống vậy + SOP liên quan. Tìm riêng từng loại để SOP nhiều đoạn không lấn mất sự cố cũ.
 * Nguồn cùng máy nhận ở ngưỡng thấp hơn (lịch sử của chính máy đó luôn đáng xem); máy khác phải rất giống.
 */
export async function similar({ userId, workspaceId = null, query, assetCode = null }) {
  const [inc, doc] = await Promise.all([
    search({ userId, workspaceId, query, assetCode, limit: 12, sourceType: "INCIDENT" }),
    search({ userId, workspaceId, query, assetCode, limit: 12, sourceType: "UPLOAD" }),
  ]);
  // e5 cho cosine dồn sát nhau (~0.83-0.92), nên nguồn của máy khác phải rất giống mới được gợi ý
  const relevant = (s) => (s.similarity ?? 0) >= (s.assetMatch ? SIMILAR_SAME_ASSET : SIMILAR_ANY_ASSET);
  return {
    incidents: onePerDoc(inc.sources).filter(relevant).slice(0, 3),
    documents: onePerDoc(doc.sources).filter(relevant).slice(0, 2),
  };
}

export async function listDocuments(workspaceId) {
  const r = await con.query(
    `SELECT d.doc_id, d.title, d.source_type, d.source_ref, d.file_name, d.status, d.error, d.chunk_count, d.created_at, d.updated_at,
            d.department_id, dep.name AS department_name, d.asset_id, a.asset_code, u.name AS created_by_name
     FROM knowledge_documents d
     LEFT JOIN departments dep ON dep.department_id = d.department_id
     LEFT JOIN assets a ON a.asset_id = d.asset_id
     LEFT JOIN users u ON u.user_id = d.created_by
     WHERE d.workspace_id = $1 ORDER BY d.updated_at DESC LIMIT 500`,
    [workspaceId]
  );
  return r.rows;
}

export async function deleteDocument(workspaceId, docId) {
  const r = await con.query(`DELETE FROM knowledge_documents WHERE doc_id = $1 AND workspace_id = $2 RETURNING doc_id`, [docId, workspaceId]);
  return r.rowCount > 0;
}
