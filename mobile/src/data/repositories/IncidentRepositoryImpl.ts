import { IIncidentRepository } from '../../domain/repositories/IIncidentRepository';
import { Incident, ReportIncidentParams } from '../../domain/entities/incident';
import apiClient from '../api/apiClient';

export class IncidentRepositoryImpl implements IIncidentRepository {
  async getAllIncidents(): Promise<Incident[]> {
    // backend trả { success, data: [...] }
    const res = await apiClient.get('/incidents');
    const rows = res.data?.data;
    if (!Array.isArray(rows)) throw new Error('Phản hồi danh sách sự cố không hợp lệ');
    return rows.map((inc: any) => this.mapToIncident(inc));
  }

  async getIncidentById(id: number): Promise<Incident> {
    const res = await apiClient.get(`/incidents/${id}`);
    if (!res.data?.data?.incident_id) throw new Error('Không đọc được sự cố');
    return this.mapToIncident(res.data.data);
  }

  async reportIncident(params: ReportIncidentParams): Promise<Incident> {
    const payload = {
      title: params.title,
      symptom: params.symptom,
      asset_id: params.assetId,
      severity: params.severity,
      evidence_urls: params.evidencePhotos,
      list_id: params.listId,
    };
    const res = await apiClient.post('/incidents', payload);
    const inc = res.data?.data?.incident ?? res.data?.data ?? res.data?.incident;
    // Chỉ coi là đã gửi khi server trả đúng mã sự cố
    if (res.data?.success !== true || !Number.isInteger(inc?.incident_id)) throw new Error('Server chưa xác nhận sự cố');
    return this.mapToIncident(inc);
  }

  async triageAndAssign(incidentId: number, assigneeId: number, priority?: string): Promise<Incident> {
    const res = await apiClient.post(`/incidents/${incidentId}/assign`, {
      technician_id: assigneeId,
      priority,
    });
    if (res.data?.success !== true) throw new Error('Server chưa xác nhận phân công');
    return this.mapToIncident(res.data.data);
  }

  async uploadEvidence(photoUri: string): Promise<string> {
    const formData = new FormData();
    const filename = photoUri.split('/').pop() || 'evidence.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('file', {
      uri: photoUri,
      name: filename,
      type,
    } as any);

    const res = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // backend trả { file: { file_url } }; không có thì báo lỗi, không lưu đường dẫn ảnh trên máy vào sự cố
    const url = res.data?.file?.file_url;
    if (typeof url !== 'string' || !url) throw new Error('Tải ảnh lên không thành công');
    return url;
  }

  private mapToIncident(inc: any): Incident {
    return {
      id: inc.incident_id,
      taskId: inc.task_id,
      title: inc.task_name || inc.task?.name,
      assetId: inc.asset_id,
      assetCode: inc.asset_code,
      assetName: inc.asset_name,
      assetLocation: inc.asset_location,
      reporterId: inc.reported_by,
      reporterName: inc.reporter_name,
      reporterAvatar: inc.reporter_avatar,
      severity: inc.severity || 'MEDIUM',
      symptom: inc.symptom || '',
      evidenceUrls: Array.isArray(inc.evidence_urls) ? inc.evidence_urls : [],
      stateCode: inc.state_code,
      stateName: inc.state_name,
      assigneeId: inc.assignee_id,
      assigneeName: inc.assignee_name,
      slaStatus: inc.sla_status,
      verifiedBy: inc.verified_by,
      verifierName: inc.verifier_name,
      verifiedAt: inc.verified_at,
      createdAt: inc.reported_at || inc.created_at,
      stateColor: inc.state_color,
      slaDeadlineAt: inc.sla_deadline_at ?? undefined,
    };
  }
}
