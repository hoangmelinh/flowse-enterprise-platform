import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadModule } from '../../../test/loadModule.cjs';

const calls: Array<[string, string, unknown?]> = [];
const replies: Record<string, unknown> = {
  'GET /incidents': { success: true, data: [{ incident_id: 31, task_id: 71, task_name: 'Máy rung', state_code: 'REPORTED', severity: 'HIGH', reported_at: '2026-12-14T01:00:00Z' }] },
  'GET /incidents/31': { success: true, data: { incident_id: 31, task_id: 71, task_name: 'Máy rung', symptom: 'Rung mạnh', asset_code: 'BT-07' } },
  'POST /upload': { file: { file_url: '/uploads/evidence.webp' } },
  'POST /incidents': { success: true, data: { incident_id: 32, task_id: 72, severity: 'CRITICAL', evidence_urls: ['/uploads/evidence.webp'] } },
};

const api = {
  get: async (url: string) => { calls.push(['GET', url]); return { data: replies[`GET ${url}`] }; },
  post: async (url: string, payload: unknown) => { calls.push(['POST', url, payload]); return { data: replies[`POST ${url}`] }; },
};
const { IncidentRepositoryImpl } = loadModule(fileURLToPath(new URL('./IncidentRepositoryImpl.ts', import.meta.url)), {
  '../api/apiClient': { __esModule: true, default: api },
});

test('sự cố từ API thật đọc đúng envelope và gửi đúng ảnh đã upload', async () => {
  const repo = new IncidentRepositoryImpl();
  const list = await repo.getAllIncidents();
  assert.equal(list[0].id, 31);
  assert.equal(list[0].title, 'Máy rung');
  assert.equal(list[0].stateCode, 'REPORTED');
  assert.equal((await repo.getIncidentById(31)).assetCode, 'BT-07');

  const photo = await repo.uploadEvidence('file:///camera/evidence.jpg');
  assert.equal(photo, '/uploads/evidence.webp');
  const created = await repo.reportIncident({
    title: 'Máy dừng', symptom: 'Không chạy', assetId: 7, severity: 'CRITICAL', evidencePhotos: [photo],
  });
  assert.equal(created.id, 32);
  assert.deepEqual(calls.at(-1), ['POST', '/incidents', {
    title: 'Máy dừng', symptom: 'Không chạy', asset_id: 7, severity: 'CRITICAL', evidence_urls: ['/uploads/evidence.webp'], list_id: undefined,
  }]);
});

test('upload chưa có URL từ máy chủ không được dùng URI trên máy làm bằng chứng', async () => {
  replies['POST /upload'] = { file: {} };
  const repo = new IncidentRepositoryImpl();
  await assert.rejects(() => repo.uploadEvidence('file:///camera/evidence.jpg'), /chưa xác nhận ảnh/);
});

test('không hiện thành công khi API chưa trả mã sự cố', async () => {
  replies['POST /incidents'] = { success: true, data: {} };
  const repo = new IncidentRepositoryImpl();
  await assert.rejects(() => repo.reportIncident({ title: 'Máy dừng', symptom: 'Không chạy', severity: 'HIGH', evidencePhotos: [] }), /chưa xác nhận báo cáo/);
});
