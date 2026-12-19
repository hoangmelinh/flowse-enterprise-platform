-- Quy trình chặt: đúng người làm từng bước, không đóng sự cố khi chưa nghiệm thu, gửi nghiệm thu phải có ảnh.
-- Chặn tự nghiệm thu (người làm không tự đóng việc của mình) nằm trong WorkflowEngine.executeTransition.

-- 1. Sự cố: nhận việc, tạm dừng chờ vật tư, tiếp tục, gửi nghiệm thu chỉ dành cho người được giao (technician) hoặc quản lý.
--    Trước đây có 'member', tức mọi thành viên công ty đều bấm được trên sự cố không phải của mình.
UPDATE workflow_transitions t
SET allowed_roles = ARRAY['admin', 'manager', 'technician']
FROM workflow_definitions d, workflow_states f, workflow_states s
WHERE d.workflow_id = t.workflow_id AND d.code = 'INCIDENT_FLOW'
  AND f.state_id = t.from_state_id AND s.state_id = t.to_state_id
  AND (f.code, s.code) IN (('ASSIGNED', 'IN_PROGRESS'), ('IN_PROGRESS', 'ON_HOLD_PENDING_PARTS'),
                           ('ON_HOLD_PENDING_PARTS', 'IN_PROGRESS'), ('IN_PROGRESS', 'WAITING_VERIFY'));

-- 2. Việc thường: bắt đầu và gửi đánh giá là của người được giao hoặc người tạo việc (quản lý vẫn làm được).
UPDATE workflow_transitions t
SET allowed_roles = ARRAY['admin', 'manager', 'assignee', 'creator']
FROM workflow_definitions d, workflow_states f, workflow_states s
WHERE d.workflow_id = t.workflow_id AND d.code = 'TASK_FLOW'
  AND f.state_id = t.from_state_id AND s.state_id = t.to_state_id
  AND (f.code, s.code) IN (('TODO', 'IN_PROGRESS'), ('IN_PROGRESS', 'REVIEW'));

-- 3. Bỏ lối tắt "Xong việc & Đóng sự cố" (IN_PROGRESS → RESOLVED): mọi sự cố phải qua bước nghiệm thu.
DELETE FROM workflow_transitions t
USING workflow_definitions d, workflow_states f, workflow_states s
WHERE d.workflow_id = t.workflow_id AND d.code = 'INCIDENT_FLOW'
  AND f.state_id = t.from_state_id AND f.code = 'IN_PROGRESS'
  AND s.state_id = t.to_state_id AND s.code = 'RESOLVED';

-- 4. Gửi nghiệm thu phải kèm ảnh sau khi sửa (AI xem trước ảnh, người nghiệm thu đối chiếu).
UPDATE workflow_transitions t
SET required_fields = ARRAY(SELECT DISTINCT unnest(COALESCE(t.required_fields, ARRAY[]::TEXT[]) || ARRAY['evidence_url']))
FROM workflow_definitions d, workflow_states f, workflow_states s
WHERE d.workflow_id = t.workflow_id AND d.code = 'INCIDENT_FLOW'
  AND f.state_id = t.from_state_id AND f.code = 'IN_PROGRESS'
  AND s.state_id = t.to_state_id AND s.code = 'WAITING_VERIFY';
