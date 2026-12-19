import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadModule } from '../../../test/loadModule.cjs';

let sent: any[] = [];
const plainText = loadModule(fileURLToPath(new URL('../../core/utils/plainText.ts', import.meta.url)));
const { AiRepositoryImpl, mapSources, mapSimilar } = loadModule(fileURLToPath(new URL('./AiRepositoryImpl.ts', import.meta.url)), {
  '../../core/utils/plainText': plainText,
  '../api/apiClient': { __esModule: true, default: { post: async (...a: any[]) => { sent = a; return { data: { response: '**Dừng máy** [S1]', sources: [{ id: 'S1', title: 'SOP-BT-01', page: 2, source_type: 'UPLOAD', excerpt: 'Thay vòng bi' }] } }; } } },
  '../local/secureStorage': { __esModule: true, default: { getCurrentWorkspaceId: async () => 3 } },
});

test('chat gửi nơi làm việc đang chọn và trả nguồn trích dẫn', async () => {
  const r = await new AiRepositoryImpl().chat('Băng tải rung?', []);
  assert.deepEqual(sent[2], { headers: { 'x-workspace-id': '3' } });
  assert.equal(r.text, 'Dừng máy [S1]');
  assert.deepEqual(r.sources, [{ id: 'S1', title: 'SOP-BT-01', heading: null, page: 2, sourceType: 'UPLOAD', incidentId: null, excerpt: 'Thay vòng bi' }]);
});

test('nguồn sai dạng bị bỏ, không làm vỡ màn hình', () => {
  assert.deepEqual(mapSources(null), []);
  assert.deepEqual(mapSources([{ id: 1 }, { title: 'x' }]), []);
  assert.equal(mapSources([{ id: 'S2', title: 'Sự cố #5', source_type: 'INCIDENT', incident_id: 5 }])[0].incidentId, 5);
});

test('gợi ý lúc báo sự cố: sự cố cũ trước SOP, bản ghi sai dạng bị bỏ', () => {
  const r = mapSimilar({
    incidents: [{ doc_id: 7, title: 'Sự cố #21 · BT-07', source_type: 'INCIDENT', incident_id: 21, same_asset: true, excerpt: 'Thay vòng bi' }, { title: 'thiếu id' }],
    documents: [{ doc_id: 2, title: 'SOP-BT-01', heading: '3. Rung bất thường', source_type: 'UPLOAD', same_asset: true }],
  });
  assert.deepEqual(r.map((x: any) => [x.key, x.sourceType, x.incidentId, x.sameAsset]), [['7', 'INCIDENT', 21, true], ['2', 'UPLOAD', null, true]]);
  assert.deepEqual(mapSimilar(null), []);
});
