// Nạp tài liệu nội bộ mẫu (knowledge_seed/*.md) và lịch sử sửa chữa vào kho tri thức của một workspace.
// Chạy: node src/config/seed_knowledge.js [workspace_id]   (mặc định: workspace tên có "An Phát")
// Chạy lại được: tài liệu mẫu cùng tên được thay mới.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import con from "./connect.js";
import { createUpload, syncIncidents } from "../services/knowledgeService.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "knowledge_seed");
// Tài liệu gắn với máy cụ thể để câu hỏi về máy đó được ưu tiên
const ASSET_OF = { "sop-bao-tri-bang-tai-bt07.md": "BT-07", "huong-dan-may-dan-thung-md03.md": "MD-03", "sop-an-toan-loto-tu-dien.md": "TD-A2" };

async function main() {
  const arg = Number(process.argv[2]);
  const ws = (
    await con.query(
      arg ? `SELECT workspace_id, name, created_by FROM workspaces WHERE workspace_id = $1` : `SELECT workspace_id, name, created_by FROM workspaces WHERE name ILIKE '%An Phát%' ORDER BY workspace_id LIMIT 1`,
      arg ? [arg] : []
    )
  ).rows[0];
  if (!ws) throw new Error("Không tìm thấy workspace để nạp tài liệu mẫu");
  console.log(`Nạp tri thức cho workspace #${ws.workspace_id} ${ws.name}`);

  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const buffer = fs.readFileSync(path.join(dir, f));
    const title = buffer.toString("utf8").match(/^#\s+(.+)$/m)?.[1]?.trim() || f;
    await con.query(`DELETE FROM knowledge_documents WHERE workspace_id = $1 AND source_type = 'UPLOAD' AND title = $2`, [ws.workspace_id, title]);
    const asset = ASSET_OF[f]
      ? (await con.query(`SELECT asset_id FROM assets WHERE workspace_id = $1 AND asset_code = $2`, [ws.workspace_id, ASSET_OF[f]])).rows[0]
      : null;
    const { doc, processing } = await createUpload({
      workspaceId: ws.workspace_id,
      userId: ws.created_by,
      title,
      assetId: asset?.asset_id ?? null,
      file: { buffer, originalname: f, mimetype: "text/markdown" },
    });
    const status = await processing;
    const { chunk_count } = (await con.query(`SELECT chunk_count FROM knowledge_documents WHERE doc_id = $1`, [doc.doc_id])).rows[0];
    console.log(`  ${status === "READY" ? "✓" : "✗"} ${title} · ${chunk_count} đoạn`);
  }
  const inc = await syncIncidents(ws.workspace_id);
  console.log(`  ✓ Lịch sử sửa chữa: nạp ${inc.indexed}/${inc.pending} sự cố`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => con.end());
