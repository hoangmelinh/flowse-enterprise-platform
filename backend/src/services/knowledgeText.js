// Xử lý văn bản cho kho tri thức: đọc tệp, bỏ dấu, chia đoạn, dựng truy vấn từ khóa. Không chạm DB để test riêng được.
import path from "path";

export const MAX_FILE_BYTES = 15 * 1024 * 1024;
const TEXT_EXT = new Set([".txt", ".md", ".markdown", ".csv"]);

/** "Vòng bi Đế" → "vong bi de": tìm không dấu vẫn ra, không cần extension unaccent. */
export const foldAccents = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

/** Đọc tệp tải lên thành danh sách trang { page, text }. PDF giữ số trang để trích dẫn đúng chỗ. */
export async function extractPages(buffer, fileName = "", mimeType = "") {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".pdf" || mimeType === "application/pdf") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((t, i) => ({ page: i + 1, text: t })).filter((p) => p.text.trim());
  }
  if (ext === ".docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer });
    return [{ page: null, text: value }];
  }
  if (TEXT_EXT.has(ext) || mimeType.startsWith("text/")) {
    return [{ page: null, text: buffer.toString("utf8") }];
  }
  throw Object.assign(new Error("Chỉ nhận PDF, DOCX, TXT, MD hoặc CSV"), { statusCode: 415 });
}

const HEADING = /^(#{1,6}\s+.+|(\d+(\.\d+)*\.?|[IVX]+\.|Điều\s+\d+\.?|Bước\s+\d+[.:]?|Chương\s+\w+\.?|Mục\s+\d+\.?)\s+\S.{0,90})$/u;
const isHeading = (line) => line.length <= 100 && (HEADING.test(line) || (line.length >= 4 && line === line.toUpperCase() && /\p{L}/u.test(line)));

/** Cắt đoạn quá dài theo câu, mỗi miếng không quá size ký tự. */
const splitLong = (text, size) => {
  if (text.length <= size) return [text];
  const sentences = text.match(/[^.!?;\n]+[.!?;]?\s*/gu) ?? [text];
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && cur.length + s.length > size) {
      out.push(cur.trim());
      cur = "";
    }
    if (s.length > size) {
      // Một "câu" dài hơn size (bảng, danh sách không dấu chấm): cắt cứng
      for (let i = 0; i < s.length; i += size) out.push(s.slice(i, i + size).trim());
      continue;
    }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};

/**
 * Chia trang thành các đoạn ~size ký tự, giữ tiêu đề mục gần nhất và số trang.
 * Đoạn sau lặp lại phần cuối đoạn trước (overlap) để câu nằm giữa hai đoạn vẫn tìm được.
 */
export function chunkPages(pages, { size = 1000, overlap = 150 } = {}) {
  const chunks = [];
  let heading = null;
  let buf = [];
  let bufLen = 0;
  let bufPage = null;
  let fresh = false; // bộ đệm có chữ mới, không chỉ phần lặp lại của đoạn trước

  const flush = () => {
    const content = buf.join("\n").trim();
    if (content) chunks.push({ heading, page: bufPage, content });
    // Giữ đuôi đoạn trước, cắt ở ranh giới từ
    const tail = content.length > overlap ? content.slice(-overlap).replace(/^\S*\s/, "") : "";
    buf = tail ? [tail] : [];
    bufLen = tail.length;
    fresh = false;
  };

  for (const { page, text } of pages) {
    const paragraphs = String(text)
      .replace(/\r/g, "")
      .split(/\n\s*\n|\n(?=\s*(?:[-•*]|\d+[.)])\s)/)
      .map((p) => p.replace(/[ \t]+/g, " ").replace(/\n+/g, " ").trim())
      .filter(Boolean);
    for (const p of paragraphs) {
      if (isHeading(p)) {
        if (fresh) flush();
        buf = [];
        bufLen = 0;
        heading = p.replace(/^#+\s*/, "");
        bufPage = page;
        continue;
      }
      for (const piece of splitLong(p, size)) {
        if (bufLen && bufLen + piece.length > size) flush();
        if (!bufLen || bufPage == null) bufPage = page;
        buf.push(piece);
        bufLen += piece.length + 1;
        fresh = true;
      }
    }
  }
  if (fresh) flush();
  return chunks.filter((c) => c.content.length >= 20);
}

/** Câu hỏi → tsquery dạng OR trên từ đã bỏ dấu; chỉ giữ chữ, số, gạch nối để không chèn được cú pháp tsquery. */
export function toTsQuery(question) {
  const words = foldAccents(question)
    .split(/[^\p{L}\p{N}-]+/u)
    .map((w) => w.replace(/^-+|-+$/g, ""))
    .filter((w) => w.length >= 2 && !STOP.has(w));
  return [...new Set(words)].slice(0, 24).join(" | ");
}

/** Tỷ lệ từ khóa (đã bỏ dấu, bỏ từ chung) của câu hỏi có mặt trong đoạn: tín hiệu thứ hai bên cạnh cosine. */
export function termCoverage(question, text) {
  const terms = toTsQuery(question).split(" | ").filter(Boolean);
  if (!terms.length) return 0;
  const words = new Set(foldAccents(text).split(/[^\p{L}\p{N}-]+/u));
  return terms.filter((t) => words.has(t)).length / terms.length;
}

// Từ hay gặp trong câu hỏi tiếng Việt, không mang nghĩa khi tìm
const STOP = new Set(
  "la cua va co cho cac nhung mot khi thi de duoc trong voi nay do ra vao len thi nhu the nao gi sao bao nhieu hay khong minh toi ban em anh chi oi a nhe a vay ve tu den cung da dang se bi".split(" ")
);

/** Nội dung từ tài liệu đưa vào prompt như dữ liệu: bỏ thẻ đóng để không thoát khỏi khối trích dẫn. */
export const quoteForPrompt = (text) => String(text).replace(/<\/?\s*tai_lieu[^>]*>/gi, "").slice(0, 1600);

export const RRF_K = 60;

/** Xếp hạng hợp nhất (Reciprocal Rank Fusion): đoạn đứng cao ở cả hai cách tìm thì lên đầu, không cần chuẩn hóa điểm. */
export function fuseRankings(lists, k = RRF_K) {
  const score = new Map();
  for (const list of lists) list.forEach((id, rank) => score.set(id, (score.get(id) ?? 0) + 1 / (k + rank + 1)));
  return [...score.entries()].sort((a, b) => b[1] - a[1]);
}

// e5 cho điểm cosine sát nhau (câu không liên quan vẫn ~0.80), nên "đủ tin" cần thêm bằng chứng từ khóa:
// rất gần về nghĩa, hoặc khá gần và phần lớn từ khóa của câu hỏi có trong đoạn. Ngưỡng chỉnh theo scripts/rag_eval.js
const SURE_SIMILARITY = Number(process.env.RAG_SURE_SIMILARITY || 0.85);
const MIN_SIMILARITY = Number(process.env.RAG_MIN_SIMILARITY || 0.8);
const MIN_COVERAGE = Number(process.env.RAG_MIN_COVERAGE || 0.5);

/** Quy tắc "đủ tin để trả lời" tách riêng để test. */
export const isConfident = (sources) => {
  const best = Math.max(0, ...sources.map((s) => s.similarity ?? 0));
  const coverage = Math.max(0, ...sources.map((s) => s.coverage ?? 0));
  return best >= SURE_SIMILARITY || (best >= MIN_SIMILARITY && coverage >= MIN_COVERAGE);
};

