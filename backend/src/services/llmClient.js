// Client LLM dùng chung cho Flowse AI. Chat ưu tiên Groq (gpt-oss-120b không có trên NVIDIA); NVIDIA NIM lo phần đọc ảnh.
// Cả hai trả cùng dạng chat.completions nên các controller không cần biết đang dùng nhà cung cấp nào.
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const NVIDIA_URL = (process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1") + "/chat/completions";

const nvidiaClient = (apiKey) => ({
  chat: {
    completions: {
      async create(body, { timeoutMs } = {}) {
        const res = await fetch(NVIDIA_URL, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(timeoutMs || Number(process.env.LLM_TIMEOUT_MS) || 60000),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const detail = data?.detail || data?.error?.message || data?.title || res.statusText;
          throw Object.assign(new Error(`NVIDIA ${res.status}: ${detail}`), { status: res.status });
        }
        return data;
      },
    },
  },
});

export const nvidia = process.env.NVIDIA_API_KEY ? nvidiaClient(process.env.NVIDIA_API_KEY) : null;

// LLM_PROVIDER=nvidia để ép chat sang NVIDIA (khi đó đặt LLM_MODEL là model có trên NVIDIA)
export const LLM_PROVIDER =
  process.env.LLM_PROVIDER || (process.env.GROQ_API_KEY ? "groq" : process.env.NVIDIA_API_KEY ? "nvidia" : null);

export const llm =
  LLM_PROVIDER === "nvidia" ? nvidia
  : LLM_PROVIDER === "groq" ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

// Prompt và tool của Flowse AI đã chỉnh theo gpt-oss-120b trên Groq
export const LLM_MODEL = process.env.LLM_MODEL || process.env.GROQ_MODEL || "openai/gpt-oss-120b";

// Đã thử 7 ảnh mẫu: Qwen đúng 7/7 (~2s/ảnh), Nemotron VL 120B đúng 3/7 và chậm hơn
export const VISION_MODEL = process.env.VISION_MODEL || "qwen/qwen4-35b-a3b";
