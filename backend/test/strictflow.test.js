// Quy trình chặt: đúng người làm từng bước, có ảnh mới gửi nghiệm thu, người làm không tự nghiệm thu,
// không đóng sự cố tắt qua nghiệm thu, không kéo thẻ vượt quy trình.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { start, stop, api, sql, makeTask, makeIncident } from './helpers.js';
import { U, WS } from './fixtures.js';

let wf, state, taskWf;
const go = (task, as, toStateId, metadata) => api('POST', `/workflows/tasks/${task}/transition`, { as, body: { toStateId, metadata } });
const assign = (task, user) => sql('INSERT INTO task_assigns (task_id, user_id, assigned_by) VALUES ($1, $2, $3)', [task, user.id, U.managerA.id]);
const stateOf = async (task) => (await sql('SELECT current_state_id FROM tasks WHERE task_id = $1', [task])).rows[0].current_state_id;
const PHOTO = { evidence_urls: ['/uploads/sau-sua.webp'] };
const REPAIR = { root_cause: 'Vòng bi mòn', resolution: 'Thay vòng bi 6204' };

/** Sự cố công ty A do `reporter` báo, đang ở trạng thái `code`; trả { inc, task }. */
async function incidentAt(code, reporter = U.adminA) {
  const inc = await makeIncident(WS.A.id, reporter.id);
  const task = (await sql('SELECT task_id FROM incidents WHERE incident_id = $1', [inc])).rows[0].task_id;
  await sql('UPDATE tasks SET workflow_id = $1, current_state_id = $2 WHERE task_id = $3', [wf, state[code], task]);
  return { inc, task };
}

before(async () => {
  await start();
  wf = (await sql("SELECT workflow_id FROM workflow_definitions WHERE code = 'INCIDENT_FLOW'")).rows[0].workflow_id;
  state = Object.fromEntries((await sql('SELECT code, state_id FROM workflow_states WHERE workflow_id = $1', [wf])).rows.map((r) => [r.code, r.state_id]));
  taskWf = (await sql("SELECT workflow_id FROM workflow_definitions WHERE code = 'TASK_FLOW'")).rows[0].workflow_id;
});
after(stop);

test('thành viên không được giao không nhận việc hộ; được giao thì nhận được', async () => {
  const { task } = await incidentAt('ASSIGNED');
  assert.equal((await go(task, U.memberA, state.IN_PROGRESS)).status, 403);
  assert.equal(await stateOf(task), state.ASSIGNED);
  await assign(task, U.memberA);
  const ok = await go(task, U.memberA, state.IN_PROGRESS);
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
});

test('gửi nghiệm thu phải có ảnh sau sửa', async () => {
  const { task } = await incidentAt('IN_PROGRESS');
  await assign(task, U.memberA);
  const noPhoto = await go(task, U.memberA, state.WAITING_VERIFY, REPAIR);
  assert.equal(noPhoto.status, 400, JSON.stringify(noPhoto.body));
  assert.match(JSON.stringify(noPhoto.body), /evidence_url/);
  const ok = await go(task, U.memberA, state.WAITING_VERIFY, { ...REPAIR, ...PHOTO });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
});

test('người làm không tự nghiệm thu: người gửi bị chặn, người khác đóng được', async () => {
  const { task } = await incidentAt('IN_PROGRESS');
  await assign(task, U.managerA);
  assert.equal((await go(task, U.managerA, state.WAITING_VERIFY, { ...REPAIR, ...PHOTO })).status, 200);
  const self = await go(task, U.managerA, state.RESOLVED);
  assert.equal(self.status, 403, JSON.stringify(self.body));
  assert.match(self.body.message, /không được tự nghiệm thu/);
  assert.equal(await stateOf(task), state.WAITING_VERIFY);
  const other = await go(task, U.adminA, state.RESOLVED);
  assert.equal(other.status, 200, JSON.stringify(other.body));
});

test('không còn lối tắt đóng sự cố bỏ qua nghiệm thu', async () => {
  const { task } = await incidentAt('IN_PROGRESS');
  const res = await go(task, U.managerA, state.RESOLVED, { ...REPAIR, ...PHOTO });
  assert.equal(res.status, 409, JSON.stringify(res.body));
  assert.equal(await stateOf(task), state.IN_PROGRESS);
});

test('kéo thẻ sang cột xong: việc theo quy trình chỉ quản lý; việc thường thì người tạo được', async () => {
  const task = await makeTask(WS.A.id, U.memberA.id);
  const space = (await sql('SELECT l.space_id FROM tasks t JOIN lists l ON l.list_id = t.list_id WHERE t.task_id = $1', [task])).rows[0].space_id;
  const add = async (name, done) => (await sql('INSERT INTO task_status (space_id, status_name, is_done_state) VALUES ($1, $2, $3) RETURNING status_id', [space, name, done])).rows[0].status_id;
  const todo = await add('Cần làm', false);
  const done = await add('Xong', true);
  const put = (as, body) => api('PUT', `/tasks/${task}`, { as, body });

  await sql('UPDATE tasks SET status_id = $1, workflow_id = $2 WHERE task_id = $3', [todo, taskWf, task]);
  const member = await put(U.memberA, { status_id: done });
  assert.equal(member.status, 403, JSON.stringify(member.body));
  assert.match(member.body.error, /quy trình/);
  assert.equal((await put(U.memberA, { name: 'Sửa tên vẫn được' })).status, 200);
  assert.equal((await put(U.managerA, { status_id: done })).status, 200);

  await sql('UPDATE tasks SET status_id = $1, workflow_id = NULL WHERE task_id = $2', [todo, task]);
  assert.equal((await put(U.memberA, { status_id: done })).status, 200);
});

test('xin vật tư và mở lại sự cố: người ngoài cuộc bị chặn', async () => {
  const { inc } = await incidentAt('IN_PROGRESS');
  const parts = await api('POST', `/incidents/${inc}/request-parts`, { as: U.memberA, body: { part_name: 'Vòng bi', quantity: 1 } });
  assert.equal(parts.status, 403, JSON.stringify(parts.body));
  const reopen = await api('POST', `/incidents/${inc}/reopen`, { as: U.memberA, body: { reason: 'Hỏng lại' } });
  assert.equal(reopen.status, 403, JSON.stringify(reopen.body));
  assert.equal((await api('POST', `/incidents/${inc}/reopen`, { as: U.managerB })).status, 403);
});
