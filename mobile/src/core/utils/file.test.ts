// Chạy: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayFileName, fileLink, isInlineImage } from './file.ts';

test('tên tệp bỏ tiền tố ngẫu nhiên, giữ nguyên tên gốc', () => {
  assert.equal(displayFileName('1797517949409-a9531ae4ce41fe8b-Bao_cao_12_2026.xlsx'), 'Bao_cao_12_2026.xlsx');
  assert.equal(displayFileName('bao-cao.pdf'), 'bao-cao.pdf');
  assert.equal(displayFileName(null), 'Tệp đính kèm');
});

test('link tệp nội bộ có token, link ngoài giữ nguyên', () => {
  assert.equal(fileLink('http://10.0.2.2:5001', '/uploads/a b.xlsx', 'x.y'), 'http://10.0.2.2:5001/uploads/a%20b.xlsx?token=x.y');
  assert.equal(fileLink('http://h', 'uploads/a.pdf'), 'http://h/uploads/a.pdf');
  assert.equal(fileLink('http://h', '/uploads/1-ab-Báo-cáo.pdf'), 'http://h/uploads/1-ab-B%C3%A1o-c%C3%A1o.pdf');
  assert.equal(fileLink('http://h', 'https://drive.google.com/x', 't'), 'https://drive.google.com/x');
});

test('chỉ ảnh trên máy chủ Flowse mới hiện ngay trong chat', () => {
  assert.equal(isInlineImage('image/webp', '/uploads/a.webp'), true);
  assert.equal(isInlineImage('image/png', 'https://drive.google.com/x'), false);
  assert.equal(isInlineImage('application/pdf', '/uploads/a.pdf'), false);
});
