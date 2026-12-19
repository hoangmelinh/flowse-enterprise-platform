import apiClient from '../api/apiClient';
import secureStorage from '../local/secureStorage';
import { toPlainText } from '../../core/utils/plainText';
import type { ColorToken } from '../../core/theme';

export type AiTurn = { role: 'user' | 'assistant'; content: string };

export type AiTaskRow = {
  id: number;
  title: string;
  subtitle?: string;
  badge?: string;
  tone?: ColorToken;
};

export type AiStatItem = {
  label: string;
  value: string | number;
  tone?: ColorToken;
};

export type AiUiBlock =
  | {
      kind: 'task_list';
      tone?: ColorToken;
      title: string;
      subtitle?: string;
      total: number;
      items: AiTaskRow[];
    }
  | {
      kind: 'stat_grid';
      title: string;
      items: AiStatItem[];
    };

/** Đề xuất của Flowse AI chế độ Work (bảng ai_actions). Chỉ ghi vào dữ liệu khi người dùng áp dụng. */
export type AiAction = {
  action_id: number;
  action_type: 'CREATE_TASK' | 'UPDATE_TASK' | 'ASSIGN_TASK' | 'DELETE_TASK';
  status: 'PENDING' | 'APPLYING' | 'APPLIED' | 'CANCELLED' | 'FAILED';
  summary: { title: string; rows: [string, string][] };
  result?: { task_id?: number; message?: string } | null;
  created_at: string;
};

/** Đoạn tài liệu nội bộ AI dùng để trả lời (RAG); id là nhãn [S1] trong câu trả lời. */
export type AiSource = {
  id: string;
  title: string;
  heading?: string | null;
  page?: number | null;
  sourceType: 'UPLOAD' | 'INCIDENT';
  incidentId?: number | null;
  excerpt: string;
};

export const mapSources = (raw: unknown): AiSource[] =>
  (Array.isArray(raw) ? raw : [])
    .filter((x: any) => typeof x?.id === 'string' && typeof x?.title === 'string')
    .map((x: any) => ({
      id: x.id,
      title: x.title,
      heading: x.heading ?? null,
      page: Number.isInteger(x.page) ? x.page : null,
      sourceType: x.source_type === 'INCIDENT' ? 'INCIDENT' : 'UPLOAD',
      incidentId: Number.isInteger(x.incident_id) ? x.incident_id : null,
      excerpt: String(x.excerpt ?? ''),
    }));

/** Gợi ý lúc báo sự cố: sự cố đã sửa giống vậy hoặc SOP liên quan (POST /knowledge/similar). */
export type SimilarCase = {
  key: string;
  title: string;
  heading?: string | null;
  sourceType: 'UPLOAD' | 'INCIDENT';
  incidentId?: number | null;
  sameAsset: boolean;
  excerpt: string;
};

export const mapSimilar = (raw: any): SimilarCase[] =>
  [...(Array.isArray(raw?.incidents) ? raw.incidents : []), ...(Array.isArray(raw?.documents) ? raw.documents : [])]
    .filter((x: any) => Number.isInteger(x?.doc_id) && typeof x?.title === 'string')
    .map((x: any) => ({
      key: String(x.doc_id),
      title: x.title,
      heading: x.heading ?? null,
      sourceType: x.source_type === 'INCIDENT' ? 'INCIDENT' : 'UPLOAD',
      incidentId: Number.isInteger(x.incident_id) ? x.incident_id : null,
      sameAsset: x.same_asset === true,
      excerpt: String(x.excerpt ?? ''),
    }));

/** Câu lỗi backend trả về ({ message }), không có thì câu chung. */
export const aiErrorText = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message || (e as Error)?.message || 'Flowse AI chưa trả lời được. Kiểm tra kết nối rồi thử lại.';

/**
 * Flowse AI qua backend. Chat: POST /ai/chat → { response, ui, sources, suggestions }.
 * Work: POST /ai/work → { data: { response, action } }; áp dụng / huỷ qua /ai/actions/:id.
 */
export class AiRepositoryImpl {
  /** Chat cũng có thể soạn việc (draft_task): trả đề xuất để áp dụng như chế độ Work, không ghi thẳng */
  async chat(
    message: string,
    history: AiTurn[]
  ): Promise<{ text: string; rawText: string; action: AiAction | null; sources: AiSource[]; ui?: AiUiBlock; suggestions: string[] }> {
    // Nơi làm việc đang chọn: AI chỉ tìm tài liệu nội bộ của đúng công ty đó
    const ws = await secureStorage.getCurrentWorkspaceId();
    const res = await apiClient.post('/ai/chat', { message, history: history.slice(-12) }, ws ? { headers: { 'x-workspace-id': String(ws) } } : undefined);
    const rawText = String(res.data?.response ?? '');
    const suggestions = Array.isArray(res.data?.suggestions)
      ? res.data.suggestions.map((s: unknown) => toPlainText(String(s ?? ''))).filter(Boolean).slice(0, 3)
      : [];
    const ui: AiUiBlock | undefined =
      res.data?.ui && (res.data.ui.kind === 'task_list' || res.data.ui.kind === 'stat_grid') ? res.data.ui : undefined;
    return {
      text: toPlainText(rawText),
      rawText,
      action: res.data?.action ?? null,
      sources: mapSources(res.data?.sources),
      ui,
      suggestions,
    };
  }

  async similar(query: string, assetCode?: string): Promise<SimilarCase[]> {
    const ws = await secureStorage.getCurrentWorkspaceId();
    const res = await apiClient.post('/knowledge/similar', { query, asset_code: assetCode }, ws ? { headers: { 'x-workspace-id': String(ws) } } : undefined);
    return mapSimilar(res.data?.data);
  }

  async work(message: string, history: AiTurn[]): Promise<{ text: string; action: AiAction | null }> {
    const res = await apiClient.post('/ai/work', { message, history: history.slice(-12) });
    return { text: toPlainText(String(res.data?.data?.response ?? '')), action: res.data?.data?.action ?? null };
  }

  async apply(actionId: number): Promise<AiAction> {
    return (await apiClient.post(`/ai/actions/${actionId}/apply`)).data.data;
  }

  async cancel(actionId: number): Promise<AiAction> {
    return (await apiClient.post(`/ai/actions/${actionId}/cancel`)).data.data;
  }

  async actions(): Promise<AiAction[]> {
    return (await apiClient.get('/ai/actions')).data.data ?? [];
  }
}
