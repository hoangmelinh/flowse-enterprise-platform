import { test } from 'node:test';
import assert from 'node:assert/strict';
import { severityOf, slaLabel } from './incident.ts';

test('mức nghiêm trọng: an toàn luôn khẩn cấp, còn lại theo ảnh hưởng', () => {
  assert.equal(severityOf('Nguy cơ an toàn', 0), 'CRITICAL');
  assert.equal(severityOf('Rung, kêu lạ', 0), 'LOW');
  assert.equal(severityOf('Rò rỉ', 1), 'MEDIUM');
  assert.equal(severityOf('Dừng máy', 2), 'HIGH');
});

test('nhãn SLA theo hạn server', () => {
  const now = Date.parse('2026-12-17T10:00:00Z');
  assert.deepEqual(slaLabel({ stateCode: 'RESOLVED', slaDeadlineAt: '2026-12-17T09:00:00Z' }, now), ['Đã đóng', 'success']);
  assert.deepEqual(slaLabel({ stateCode: 'REPORTED' }, now), ['Chưa có SLA', 'muted']);
  assert.deepEqual(slaLabel({ stateCode: 'REPORTED', slaDeadlineAt: '2026-12-17T10:20:00Z' }, now), ['Còn 20 phút', 'warning']);
  assert.deepEqual(slaLabel({ stateCode: 'ASSIGNED', slaDeadlineAt: '2026-12-17T12:05:00Z' }, now), ['Còn 2 giờ 05', 'success']);
  assert.deepEqual(slaLabel({ stateCode: 'IN_PROGRESS', slaDeadlineAt: '2026-12-17T08:55:00Z' }, now), ['Quá 1 giờ 05', 'danger']);
});
