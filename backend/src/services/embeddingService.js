// Embedding chạy ngay trong backend (không gửi dữ liệu công ty ra ngoài): multilingual-e5-small, 384 chiều, có tiếng Việt.
import path from "path";
import { fileURLToPath } from "url";

export const EMBEDDING_DIM = 384;
const MODEL = process.env.EMBEDDING_MODEL || "Xenova/multilingual-e5-small";
const CACHE_DIR = process.env.EMBEDDING_CACHE_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.models");
const BATCH = 16;

let loading = null;

/** Nạp model một lần (lần đầu tải ~120MB về .models, các lần sau đọc từ đĩa). */
const getExtractor = () => {
  loading ??= (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.cacheDir = CACHE_DIR;
    return pipeline("feature-extraction", MODEL, { dtype: "q8" });
  })().catch((err) => {
    loading = null; // lỗi mạng lần đầu thì lần sau thử lại
    throw err;
  });
  return loading;
};

const embed = async (texts) => {
  const extractor = await getExtractor();
  const out = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const t = await extractor(texts.slice(i, i + BATCH), { pooling: "mean", normalize: true });
    out.push(...t.tolist());
  }
  return out;
};

// e5 cần tiền tố "query:" / "passage:" để hai phía nằm cùng không gian
export const embedQuery = async (text) => (await embed([`query: ${text}`]))[0];
export const embedPassages = (texts) => embed(texts.map((t) => `passage: ${t}`));

/** Nạp sẵn model lúc khởi động để câu hỏi đầu tiên không phải chờ ~20 giây. */
export const warmUpEmbeddings = () =>
  getExtractor().then(
    () => console.log(`[RAG] Đã nạp model embedding ${MODEL}`),
    (err) => console.warn("[RAG] Chưa nạp được model embedding:", err.message)
  );
