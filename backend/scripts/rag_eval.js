// Đo chất lượng tìm kiếm của kho tri thức trên bộ câu hỏi có đáp án (rag_eval.json).
// hit@1, hit@5: tài liệu đúng nằm ở vị trí đầu / trong 5 đoạn đầu. MRR: trung bình 1/vị trí đúng.
// no_answer: câu hỏi không có trong kho, hệ thống phải trả confident=false để AI không bịa.
// Chạy: node scripts/rag_eval.js   (cần đã chạy src/config/seed_knowledge.js)
import fs from "fs";
import con from "../src/config/connect.js";
import { search } from "../src/services/knowledgeService.js";

const spec = JSON.parse(fs.readFileSync(new URL("./rag_eval.json", import.meta.url), "utf8"));
const ws = (await con.query(`SELECT workspace_id, created_by FROM workspaces WHERE name ILIKE $1 ORDER BY workspace_id LIMIT 1`, [`%${spec.workspace_name}%`])).rows[0];
if (!ws) throw new Error("Chưa có workspace mẫu");
const userId = ws.created_by; // chủ workspace (admin) đọc được mọi tài liệu

let hit1 = 0, hit5 = 0, rr = 0, answered = 0;
const misses = [];
for (const c of spec.cases) {
  const { sources, confident } = await search({ userId, workspaceId: ws.workspace_id, query: c.q, limit: 5 });
  if (confident) answered++; else misses.push(`(bị từ chối) ${c.q}`);
  const rank = sources.findIndex((s) => s.title.startsWith(c.expect));
  if (rank === 0) hit1++;
  if (rank >= 0) { hit5++; rr += 1 / (rank + 1); } else misses.push(`${c.q} → ${sources[0]?.title ?? "(không có)"}`);
}
let refused = 0;
const leaks = [];
for (const q of spec.no_answer) {
  const { confident, sources } = await search({ userId, workspaceId: ws.workspace_id, query: q, limit: 5 });
  if (!confident) refused++; else leaks.push(`${q} → ${sources[0]?.title} (sim ${sources[0]?.similarity})`);
}
const n = spec.cases.length;
const pct = (x, d) => `${((100 * x) / d).toFixed(1)}%`;
console.log(`Câu có đáp án: ${n}`);
console.log(`  hit@1 ${pct(hit1, n)} · hit@5 ${pct(hit5, n)} · MRR ${(rr / n).toFixed(3)} · được trả lời ${pct(answered, n)}`);
console.log(`Câu không có trong kho: ${spec.no_answer.length} · từ chối đúng ${pct(refused, spec.no_answer.length)}`);
if (misses.length) console.log("Trượt:\n  " + misses.join("\n  "));
if (leaks.length) console.log("Trả lời khi không nên:\n  " + leaks.join("\n  "));
await con.end();
