// Tổ bảo trì (departments.covers_all_assets) thấy máy và sự cố của mọi phòng ban trong công ty mình,
// nhưng phạm vi chung (công việc, người dùng) không đổi và không lan sang công ty khác.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { start, stop, api, sql, makeIncident } from './helpers.js';
import { U, WS } from './fixtures.js';

const dept = async (code, wsId, coversAll = false) =>
  (await sql('INSERT INTO departments (name, code, workspace_id, covers_all_assets) VALUES ($1, $1, $2, $3) RETURNING department_id', [code, wsId, coversAll])).rows[0].department_id;
const assetIn = async (code, deptId, wsId) =>
  (await sql("INSERT INTO assets (asset_code, name, qr_token, department_id, workspace_id) VALUES ($1, $1, $1, $2, $3) RETURNING asset_id", [code, deptId, wsId])).rows[0].asset_id;

let line, maint, qa, incLine, incB, oldDept;
before(async () => {
  await start();
  oldDept = (await sql('SELECT department_id FROM users WHERE user_id = $1', [U.memberA.id])).rows[0].department_id;
  line = await dept('MS_LINE', WS.A.id);
  maint = await dept('MS_MAINT', WS.A.id, true);
  qa = await dept('MS_QA', WS.A.id);
  incLine = await makeIncident(WS.A.id, U.adminA.id);
  await sql('UPDATE incidents SET asset_id = $1 WHERE incident_id = $2', [await assetIn('MS-L1', line, WS.A.id), incLine]);
  const deptB = await dept('MS_B', WS.B.id);
  incB = await makeIncident(WS.B.id, U.adminB.id);
  await sql('UPDATE incidents SET asset_id = $1 WHERE incident_id = $2', [await assetIn('MS-B1', deptB, WS.B.id), incB]);
});
after(async () => {
  await sql('UPDATE users SET department_id = $1 WHERE user_id = $2', [oldDept, U.memberA.id]);
  await stop();
});

const seen = async () => (await api('GET', '/incidents', { as: U.memberA })).body.data.map((i) => i.incident_id);

test('thành viên tổ bảo trì thấy sự cố máy của dây chuyền khác trong công ty mình, không thấy công ty khác', async () => {
  await sql('UPDATE users SET department_id = $1 WHERE user_id = $2', [maint, U.memberA.id]);
  const ids = await seen();
  assert.ok(ids.includes(incLine), ids.join(','));
  assert.ok(!ids.includes(incB), ids.join(','));

  const { default: Department } = await import('../src/models/Department.js');
  assert.deepEqual(await Department.getAccessibleDepartmentIds(U.memberA.id, null, WS.A.id), [maint]); // phạm vi chung không đổi
  const assetScope = await Department.getAssetScopeDepartmentIds(U.memberA.id, null, WS.A.id);
  assert.ok(assetScope.includes(line) && assetScope.includes(qa), assetScope.join(','));
});

test('phòng ban thường (QA) không thấy sự cố máy của dây chuyền', async () => {
  await sql('UPDATE users SET department_id = $1 WHERE user_id = $2', [qa, U.memberA.id]);
  assert.ok(!(await seen()).includes(incLine));
});
