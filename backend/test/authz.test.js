// Việc 2: admin/manager chỉ có quyền trong workspace của mình.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { start, stop, api, sql } from './helpers.js';
import { U, WS } from './fixtures.js';

let taskB; // việc thuộc công ty B
const pendingApproval = async () =>
  (await sql("INSERT INTO approvals (task_id, step_order, status) VALUES ($1, 1, 'PENDING') RETURNING approval_id", [taskB])).rows[0].approval_id;

before(async () => {
  await start();
  const space = (await sql('INSERT INTO spaces (workspace_id, name, created_by) VALUES ($1, $2, $3) RETURNING space_id', [WS.B.id, 'Không gian B', U.adminB.id])).rows[0].space_id;
  const list = (await sql('INSERT INTO lists (space_id, name, created_by) VALUES ($1, $2, $3) RETURNING list_id', [space, 'Danh sách B', U.adminB.id])).rows[0].list_id;
  taskB = (await sql("INSERT INTO tasks (list_id, name, created_by, work_item_type) VALUES ($1, 'Mua vật tư B', $2, 'REQUEST') RETURNING task_id", [list, U.adminB.id])).rows[0].task_id;
});
after(stop);

test('manager công ty A không duyệt được phiếu của công ty B', async () => {
  const id = await pendingApproval();
  const res = await api('POST', `/approvals/${id}/decision`, { as: U.managerA, body: { status: 'APPROVED' } });
  assert.equal(res.status, 403, JSON.stringify(res.body));
  const row = (await sql('SELECT status FROM approvals WHERE approval_id = $1', [id])).rows[0];
  assert.equal(row.status, 'PENDING');
});

test('admin công ty A không duyệt được phiếu của công ty B', async () => {
  const id = await pendingApproval();
  const res = await api('POST', `/approvals/${id}/decision`, { as: U.adminA, body: { status: 'APPROVED' } });
  assert.equal(res.status, 403, JSON.stringify(res.body));
});

test('manager công ty B duyệt được phiếu của công ty mình', async () => {
  const id = await pendingApproval();
  const res = await api('POST', `/approvals/${id}/decision`, { as: U.managerB, body: { status: 'APPROVED' } });
  assert.equal(res.status, 200, JSON.stringify(res.body));
});

test('vai trò của manager A trên việc của công ty B không có admin/manager', async () => {
  const { default: WorkflowEngine } = await import('../src/core/WorkflowEngine.js');
  const roles = await WorkflowEngine.getUserRolesForTask(U.managerA.id, taskB);
  assert.ok(!roles.includes('manager') && !roles.includes('admin'), roles.join(','));
  const own = await WorkflowEngine.getUserRolesForTask(U.managerB.id, taskB);
  assert.ok(own.includes('manager'), own.join(','));
});

test('danh sách chờ duyệt không lộ phiếu của công ty khác', async () => {
  const id = await pendingApproval();
  const ids = (res) => (res.body.data ?? res.body).map((a) => a.approval_id);
  const a = await api('GET', '/approvals/pending', { as: U.managerA });
  assert.equal(a.status, 200, JSON.stringify(a.body));
  assert.ok(!ids(a).includes(id));
  const b = await api('GET', '/approvals/pending', { as: U.managerB });
  assert.ok(ids(b).includes(id));
});

test('duyệt lần hai: 409 kèm câu tiếng Việt (không phải lỗi 500); phiếu không tồn tại: 404', async () => {
  const id = await pendingApproval();
  assert.equal((await api('POST', `/approvals/${id}/decision`, { as: U.managerB, body: { status: 'APPROVED' } })).status, 200);
  const again = await api('POST', `/approvals/${id}/decision`, { as: U.adminB, body: { status: 'REJECTED', decisionNote: 'muộn' } });
  assert.equal(again.status, 409, JSON.stringify(again.body));
  assert.match(again.body.message, /đã được người khác xử lý/);
  assert.equal((await sql('SELECT status FROM approvals WHERE approval_id = $1', [id])).rows[0].status, 'APPROVED');
  assert.equal((await api('POST', '/approvals/999999/decision', { as: U.managerB, body: { status: 'APPROVED' } })).status, 404);
});

test('space_id trong body không đổi được nơi kiểm quyền sang công ty khác', async () => {
  const spaceA = (await sql('INSERT INTO spaces (workspace_id, name, created_by) VALUES ($1, $2, $3) RETURNING space_id', [WS.A.id, 'Không gian A', U.adminA.id])).rows[0].space_id;
  const put = await api('PUT', `/tasks/${taskB}`, { as: U.adminA, body: { space_id: spaceA, name: 'Bị sửa' } });
  assert.equal(put.status, 403, JSON.stringify(put.body));
  const del = await api('DELETE', `/tasks/${taskB}`, { as: U.adminA, body: { space_id: spaceA } });
  assert.equal(del.status, 403, JSON.stringify(del.body));
  const row = (await sql('SELECT name, deleted_at FROM tasks WHERE task_id = $1', [taskB])).rows[0];
  assert.deepEqual([row.name, row.deleted_at], ['Mua vật tư B', null]);
  const space = await api('POST', `/spaces/workspaces/${WS.B.id}`, { as: U.adminA, body: { space_id: spaceA, name: 'Lọt vào B' } });
  assert.equal(space.status, 403, JSON.stringify(space.body));
});

test('admin chỉ quản trị thiết bị và phòng ban của công ty mình', async () => {
  const deptB = (await sql("INSERT INTO departments (name, code, workspace_id) VALUES ('Tổ B', 'T_B', $1) RETURNING department_id", [WS.B.id])).rows[0].department_id;
  const assetB = (await sql("INSERT INTO assets (asset_code, name, qr_token, department_id, workspace_id) VALUES ('B-01', 'Máy B', 'qr-b-01', $1, $2) RETURNING asset_id", [deptB, WS.B.id])).rows[0].asset_id;

  assert.equal((await api('POST', `/assets/${assetB}/rotate-qr`, { as: U.adminA })).status, 403);
  assert.equal((await sql('SELECT qr_token FROM assets WHERE asset_id = $1', [assetB])).rows[0].qr_token, 'qr-b-01');
  assert.equal((await api('PUT', `/departments/${deptB}`, { as: U.adminA, body: { name: 'Bị sửa' } })).status, 403);
  assert.equal((await api('POST', '/assets', { as: U.adminA, body: { asset_code: 'A-LỌT', name: 'x', department_id: deptB } })).status, 403);
  assert.equal((await api('POST', '/departments', { as: U.adminA, body: { name: 'x', code: 'X_B', workspace_id: WS.B.id } })).status, 403);
  assert.equal((await api('POST', '/departments', { as: U.managerA, body: { name: 'x', code: 'X_A' } })).status, 403);

  const own = await api('POST', '/departments', { as: U.adminA, body: { name: 'Tổ A', code: 'T_A' } });
  assert.equal(own.status, 201, JSON.stringify(own.body));
  assert.equal(own.body.data.workspace_id, WS.A.id);
  assert.equal((await api('POST', `/assets/${assetB}/rotate-qr`, { as: U.adminB })).status, 200);
});

test('/users/contexts tính quyền theo nơi làm việc đang chọn', async () => {
  await sql("INSERT INTO workspace_members (workspace_id, user_id, role_id) VALUES ($1, $2, (SELECT role_id FROM roles WHERE role_name = 'member'))", [WS.B.id, U.managerA.id]);
  try {
    const at = async (ws) => (await api('GET', `/users/contexts?workspaceId=${ws}`, { as: U.managerA })).body.data;
    const a = await at(WS.A.id), b = await at(WS.B.id);
    assert.deepEqual([a.current_workspace_id, a.capabilities.can_approve], [WS.A.id, true]);
    assert.deepEqual([b.current_workspace_id, b.capabilities.can_approve, b.capabilities.can_execute_repair], [WS.B.id, false, false]);
    assert.deepEqual(a.workspaces.map((w) => w.workspace_id), [WS.A.id, WS.B.id]);
  } finally {
    await sql('DELETE FROM workspace_members WHERE workspace_id = $1 AND user_id = $2', [WS.B.id, U.managerA.id]);
  }
});

test('thiết bị và mã QR của công ty khác: 404, không lẫn vào danh sách', async () => {
  const assetB = (await sql("INSERT INTO assets (asset_code, name, qr_token, workspace_id) VALUES ('B-QR', 'Máy B', 'flw_tok_b_qr', $1) RETURNING asset_id", [WS.B.id])).rows[0].asset_id;
  assert.equal((await api('GET', '/assets/resolve?token=flw_tok_b_qr', { as: U.memberA })).status, 404);
  assert.equal((await api('GET', `/assets/${assetB}`, { as: U.adminA })).status, 404);
  assert.equal((await api('GET', `/assets/${assetB}/health-record`, { as: U.adminA })).status, 404);
  assert.equal((await api('GET', `/inspections/assets/${assetB}/checklist`, { as: U.adminA })).status, 404);
  const list = await api('GET', '/assets', { as: U.adminA });
  assert.ok(!list.body.data.some((a) => a.asset_id === assetB));
  assert.equal((await api('GET', '/assets/resolve?token=flw_tok_b_qr', { as: U.managerB })).status, 200);
  assert.ok((await api('GET', '/assets', { as: U.managerB })).body.data.some((a) => a.asset_id === assetB));
});

test('thiết bị tạo mới không truyền mã QR: mã ngẫu nhiên, không đoán được', async () => {
  const res = await api('POST', '/assets', { as: U.adminA, body: { asset_code: 'A-NEW', name: 'Máy mới' } });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.match(res.body.data.qr_token, /^flw_tok_[0-9a-f]{24}$/);
});

test('nhập tay mã máy trên /assets/resolve: thấy máy công ty mình, công ty khác 404', async () => {
  await sql("INSERT INTO assets (asset_code, name, qr_token, workspace_id) VALUES ('B-CODE', 'Máy B2', 'flw_tok_b_code', $1)", [WS.B.id]);
  assert.equal((await api('GET', '/assets/resolve?code=b-code', { as: U.managerB })).body.data.asset.asset_code, 'B-CODE');
  assert.equal((await api('GET', '/assets/resolve?code=B-CODE', { as: U.adminA })).status, 404);
  assert.equal((await api('GET', '/assets/resolve', { as: U.adminA })).status, 400);
});

test('thống kê dừng máy và tóm tắt sự cố bằng AI: không lẫn dữ liệu công ty khác', async () => {
  const { makeIncident } = await import('./helpers.js');
  const asset = (await sql("INSERT INTO assets (asset_code, name, qr_token, workspace_id) VALUES ('A-STAT', 'Máy A thống kê', 'flw_tok_a_stat', $1) RETURNING asset_id", [WS.A.id])).rows[0].asset_id;
  const inc = await makeIncident(WS.A.id, U.memberA.id);
  await sql('UPDATE incidents SET asset_id = $1, resolved_at = now(), downtime_minutes = 77 WHERE incident_id = $2', [asset, inc]);
  const top = async (who) => {
    const r = await api('GET', '/incidents/stats/downtime-mttr?period=all', { as: who });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    return (r.body.data ?? r.body).topDowntimeAssets.map((a) => a.asset_code);
  };
  assert.ok((await top(U.adminA)).includes('A-STAT'));
  assert.ok(!(await top(U.managerB)).includes('A-STAT'));
  assert.equal((await api('POST', '/ai/summarize-incident', { as: U.managerB, body: { incident_id: inc } })).status, 404);
});

test('phân quyền theo luồng: QA nghiệm thu, kỹ thuật viên được giao mới sửa, member chỉ sửa việc của mình', async () => {
  const { makeIncident } = await import('./helpers.js');
  const wf = (await sql("SELECT workflow_id FROM workflow_definitions WHERE code = 'INCIDENT_FLOW'")).rows[0].workflow_id;
  const st = Object.fromEntries((await sql('SELECT code, state_id FROM workflow_states WHERE workflow_id = $1', [wf])).rows.map((r) => [r.code, r.state_id]));
  const incidentAt = async (code) => {
    const inc = await makeIncident(WS.A.id, U.adminA.id);
    const task = (await sql('SELECT task_id FROM incidents WHERE incident_id = $1', [inc])).rows[0].task_id;
    await sql('UPDATE tasks SET workflow_id = $1, current_state_id = $2 WHERE task_id = $3', [wf, st[code], task]);
    return task;
  };
  const move = (who, task, to, metadata) => api('POST', `/workflows/tasks/${task}/transition`, { as: who, body: { toStateId: st[to], metadata } });

  // QA: phòng mã "A_QA" (không phải đúng "QA") vẫn được nghiệm thu, và app cũng hiện đúng quyền đó
  const qaDept = (await sql("INSERT INTO departments (name, code, workspace_id) VALUES ('QA A', 'A_QA', $1) RETURNING department_id", [WS.A.id])).rows[0].department_id;
  await sql('UPDATE users SET department_id = $1 WHERE user_id = $2', [qaDept, U.memberA.id]);
  try {
    const ctx = await api('GET', `/users/contexts?workspaceId=${WS.A.id}`, { as: U.memberA });
    assert.equal(ctx.body.data.capabilities.can_verify_incident, true);
    const verify = await move(U.memberA, await incidentAt('WAITING_VERIFY'), 'RESOLVED');
    assert.equal(verify.status, 200, JSON.stringify(verify.body));
  } finally {
    await sql('UPDATE users SET department_id = NULL WHERE user_id = $1', [U.memberA.id]);
  }

  // Sửa chữa: member không được giao thì không bắt đầu được; được giao thì được
  const repair = await incidentAt('ASSIGNED');
  assert.equal((await move(U.memberA, repair, 'IN_PROGRESS')).status, 403);
  await sql('INSERT INTO task_assigns (task_id, user_id) VALUES ($1, $2)', [repair, U.memberA.id]);
  assert.equal((await move(U.memberA, repair, 'IN_PROGRESS')).status, 200);

  // Việc thường: member chỉ sửa việc mình tạo / được giao, không giao việc cho người khác
  const list = (await sql("SELECT l.list_id FROM lists l JOIN spaces s ON s.space_id = l.space_id WHERE s.workspace_id = $1 LIMIT 1", [WS.A.id])).rows[0].list_id;
  const others = (await sql("INSERT INTO tasks (list_id, name, created_by) VALUES ($1, 'Việc của Admin', $2) RETURNING task_id", [list, U.adminA.id])).rows[0].task_id;
  assert.equal((await api('PUT', `/tasks/${others}`, { as: U.memberA, body: { name: 'Member sửa' } })).status, 403);
  assert.equal((await api('PUT', `/tasks/${others}`, { as: U.managerA, body: { name: 'Manager sửa' } })).status, 200);
  assert.equal((await api('POST', `/tasks/${others}/assignees`, { as: U.memberA, body: { userId: U.memberA.id } })).status, 403);
  assert.equal((await api('POST', `/tasks/lists/${list}`, { as: U.memberA, body: { name: 'Giao cho người khác', assignee_ids: [U.managerA.id] } })).status, 403);
  const mine = await api('POST', `/tasks/lists/${list}`, { as: U.memberA, body: { name: 'Tự nhận', assignee_ids: [U.memberA.id] } });
  assert.equal(mine.status, 201, JSON.stringify(mine.body));
  const mineId = mine.body.task_id ?? mine.body.data?.task_id;
  assert.equal((await api('PUT', `/tasks/${mineId}`, { as: U.memberA, body: { name: 'Sửa việc của mình' } })).status, 200);
});
