-- Member chỉ làm việc của mình: bước sửa chữa cho người được giao (technician), việc thường cho người được giao / người tạo.
-- Admin, manager (kể cả trưởng phòng ban của việc) vẫn làm được mọi bước như trước.

-- Sự cố: bắt đầu, tạm dừng chờ vật tư, làm tiếp, báo sửa xong → chỉ kỹ thuật viên được giao
UPDATE workflow_transitions t
SET allowed_roles = array_remove(t.allowed_roles, 'member')
FROM workflow_definitions d
WHERE d.workflow_id = t.workflow_id AND d.code = 'INCIDENT_FLOW' AND 'member' = ANY(t.allowed_roles);

-- Việc thường: bắt đầu làm, gửi review → người được giao hoặc người tạo việc
UPDATE workflow_transitions t
SET allowed_roles = ARRAY(SELECT DISTINCT unnest(array_remove(t.allowed_roles, 'member') || ARRAY['assignee', 'creator']))
FROM workflow_definitions d
WHERE d.workflow_id = t.workflow_id AND d.code = 'TASK_FLOW' AND 'member' = ANY(t.allowed_roles);

-- Giao việc cho người khác là việc của quản lý (app đã ẩn nút này với member)
DELETE FROM role_permissions
WHERE role_id = (SELECT role_id FROM roles WHERE LOWER(role_name) = 'member')
  AND permission_id = (SELECT permission_id FROM permissions WHERE permission_name = 'TASK_ASSIGN');
