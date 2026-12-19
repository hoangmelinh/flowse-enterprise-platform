import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadModule } from '../../../test/loadModule.cjs';

let reply: any = {};
let sent: any[] = [];
const api = {
  get: async (...args: any[]) => { sent = args; return { data: reply }; },
  post: async (...args: any[]) => { sent = args; return { data: reply }; },
};
const { IncidentRepositoryImpl } = loadModule(fileURLToPath(new URL('./IncidentRepositoryImpl.ts', import.meta.url)), {
  '../api/apiClient': { __esModule: true, default: api },
});
const repo = new IncidentRepositoryImpl();

test('danh sách đọc từ { success, data } và ánh xạ trạng thái, người xử lý', async () => {
  reply = { success: true, data: [{ incident_id: 5, task_id: 9, task_name: 'Rung · BT-07', state_code: 'ASSIGNED', state_name: 'Đã giao', assignee_id: 3, assignee_name: 'Thành', severity: 'HIGH', symptom: 'rung', evidence_urls: ['/uploads/a.webp'] }] };
  const [i] = await repo.getAllIncidents();
  assert.equal(i.id, 5);
  assert.equal(i.title, 'Rung · BT-07');
  assert.equal(i.stateCode, 'ASSIGNED');
  assert.equal(i.assigneeId, 3);
  assert.deepEqual(i.evidenceUrls, ['/uploads/a.webp']);
});

test('phản hồi danh sách sai dạng thì báo lỗi, không trả rỗng giả', async () => {
  reply = [{ incident_id: 1 }];
  await assert.rejects(() => repo.getAllIncidents());
});

test('tải ảnh: lấy file.file_url; thiếu thì lỗi chứ không lưu đường dẫn trên máy', async () => {
  reply = { file: { file_url: '/uploads/x.webp' } };
  assert.equal(await repo.uploadEvidence('file:///tmp/p.jpg'), '/uploads/x.webp');
  reply = { message: 'ok' };
  await assert.rejects(() => repo.uploadEvidence('file:///tmp/p.jpg'));
});

test('báo sự cố chỉ thành công khi server trả mã sự cố', async () => {
  reply = { success: true, data: { incident_id: 42, task_id: 7, severity: 'HIGH', symptom: 's' } };
  const inc = await repo.reportIncident({ title: 't', symptom: 's', assetId: 2, severity: 'HIGH', evidencePhotos: ['/uploads/x.webp'] });
  assert.equal(inc.id, 42);
  assert.equal(sent[1].asset_id, 2);
  reply = { success: true, data: {} };
  await assert.rejects(() => repo.reportIncident({ title: 't', symptom: 's', assetId: 2, severity: 'HIGH', evidencePhotos: [] }));
});

test('phân công gửi technician_id như backend đọc', async () => {
  reply = { success: true, data: {} };
  await repo.triageAndAssign(5, 8);
  assert.deepEqual(sent, ['/incidents/5/assign', { technician_id: 8, priority: undefined }]);
});
