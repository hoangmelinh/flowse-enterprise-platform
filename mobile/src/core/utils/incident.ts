import type { ColorToken } from '../theme';
import type { Incident, IncidentSeverity } from '../../domain/entities/incident';

export const VERIFY = 'WAITING_VERIFY';
export const CLOSED = ['RESOLVED', 'CANCELLED'];
export const SEVERITY_LABEL: Record<IncidentSeverity, string> = { LOW: 'Thấp', MEDIUM: 'Trung bình', HIGH: 'Cao', CRITICAL: 'Khẩn cấp' };

/** Mức nghiêm trọng gửi server: nguy cơ an toàn luôn khẩn cấp, còn lại theo mức ảnh hưởng tới máy. */
export const severityOf = (symptom: string, impact: number): IncidentSeverity =>
  symptom === 'Nguy cơ an toàn' ? 'CRITICAL' : (['LOW', 'MEDIUM', 'HIGH'] as const)[impact] ?? 'MEDIUM';

/** Nhãn SLA từ hạn server trả; đã đóng thì không đếm giờ. */
export const slaLabel = (i: Pick<Incident, 'slaDeadlineAt' | 'stateCode'>, now = Date.now()): [string, ColorToken] => {
  if (CLOSED.includes(i.stateCode ?? '')) return ['Đã đóng', 'success'];
  if (!i.slaDeadlineAt) return ['Chưa có SLA', 'muted'];
  const mins = Math.round((new Date(i.slaDeadlineAt).getTime() - now) / 60000);
  const fmt = (m: number) => (m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ ${String(m % 60).padStart(2, '0')}`);
  if (mins < 0) return [`Quá ${fmt(-mins)}`, 'danger'];
  return [`Còn ${fmt(mins)}`, mins <= 30 ? 'warning' : 'success'];
};

