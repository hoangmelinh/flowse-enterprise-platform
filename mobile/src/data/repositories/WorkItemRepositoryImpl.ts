import { IWorkItemRepository } from '../../domain/repositories/IWorkItemRepository';
import { SpaceTree, WorkActivity, WorkComment, WorkItem, WorkflowTransition, WorkItemType } from '../../domain/entities/workitem';
import apiClient from '../api/apiClient';

export class WorkItemRepositoryImpl implements IWorkItemRepository {
  async getMyWorkItems(filterType?: WorkItemType): Promise<WorkItem[]> {
    const params: Record<string, string> = {};
    if (filterType) {
      params.type = filterType;
    }
    const res = await apiClient.get('/tasks/my-tasks', { params });
    // API trả về nhóm theo trạng thái: [{ id, name, tasks: [...] }]
    const groups: any[] = Array.isArray(res.data) ? res.data : [];
    return groups.flatMap((g) => g.tasks ?? []).map((item: any) => this.mapToWorkItem(item));
  }

  async getWorkItemById(id: number): Promise<WorkItem> {
    const res = await apiClient.get(`/tasks/${id}`);
    return this.mapToWorkItem(res.data?.task || res.data);
  }

  async getAvailableTransitions(workItemId: number): Promise<WorkflowTransition[]> {
    const res = await apiClient.get(`/workflows/tasks/${workItemId}/transitions`);
    // backend trả { success, data: [...] }
    return (res.data?.data ?? res.data ?? []).map((t: any) => ({
      id: t.transition_id,
      transitionName: t.transition_name,
      fromStateId: t.from_state_id,
      toStateId: t.to_state_id,
      toStateName: t.to_state_name,
      toStateColor: t.to_state_color,
      allowedRoles: t.allowed_roles || [],
      requiredFields: t.required_fields || [],
      requiresApproval: !!t.requires_approval,
      triggerAction: t.trigger_action,
    }));
  }

  async transitionWorkItem(
    workItemId: number,
    toStateId: number,
    baseVersion: number,
    note?: string,
    metadata?: Record<string, unknown>
  ): Promise<WorkItem> {
    // base_version: người khác đã chuyển trước thì backend trả 409 kèm trạng thái hiện tại
    const res = await apiClient.post(`/workflows/tasks/${workItemId}/transition`, {
      to_state_id: toStateId,
      base_version: baseVersion,
      note,
      metadata,
    });
    return this.mapToWorkItem(res.data?.task || res.data);
  }

  async assignWorkItem(workItemId: number, assigneeId: number): Promise<WorkItem> {
    // backend chỉ trả { message }, nên đọc lại việc sau khi giao
    await apiClient.post(`/tasks/${workItemId}/assignees`, { userId: assigneeId });
    return this.getWorkItemById(workItemId);
  }

  async createTask(data: {
    title: string;
    description?: string;
    listId: number;
    priority?: string;
  }): Promise<WorkItem> {
    // backend: POST /work-items → 201 { success, data: task }; list_id phải thuộc workspace của người tạo
    const res = await apiClient.post('/work-items', {
      title: data.title,
      description: data.description,
      list_id: data.listId,
      priority: data.priority || 'Normal',
    });
    return this.mapToWorkItem(res.data?.data);
  }

  async getComments(workItemId: number): Promise<WorkComment[]> {
    const res = await apiClient.get(`/tasks/${workItemId}/comments`);
    if (!Array.isArray(res.data)) throw new Error('Không đọc được trao đổi');
    return res.data.map(mapComment);
  }

  async addComment(workItemId: number, content: string): Promise<WorkComment> {
    const res = await apiClient.post(`/tasks/${workItemId}/comments`, { content });
    if (!res.data?.comment_id) throw new Error('Server chưa xác nhận tin nhắn');
    return mapComment(res.data);
  }

  async getActivities(workItemId: number): Promise<WorkActivity[]> {
    const res = await apiClient.get(`/activities/tasks/${workItemId}`, { params: { limit: 20 } });
    const rows = Array.isArray(res.data) ? res.data : res.data?.data;
    if (!Array.isArray(rows)) throw new Error('Không đọc được hoạt động');
    return rows.map((a: any) => ({ id: a.activity_id, userName: a.user_name || a.username || 'Hệ thống', label: a.action_label || a.action, createdAt: a.created_at }));
  }

  async getSpaces(workspaceId: number): Promise<SpaceTree[]> {
    // backend trả { status, data: [{ spaceId, name, folders: [{ name, lists }], lists }] }
    const res = await apiClient.get(`/spaces/workspaces/${workspaceId}`);
    const rows = res.data?.data;
    if (!Array.isArray(rows)) throw new Error('Không đọc được không gian');
    return rows.map((sp: any) => ({
      id: sp.spaceId,
      name: sp.name,
      description: sp.description || undefined,
      lists: [
        ...(sp.lists || []).map((l: any) => ({ id: l.list_id, name: l.name })),
        ...(sp.folders || []).flatMap((f: any) => (f.lists || []).map((l: any) => ({ id: l.list_id, name: l.name, folderName: f.name }))),
      ],
    }));
  }

  private mapToWorkItem(item: any): WorkItem {
    return {
      id: item.task_id || item.id,
      type: (item.work_item_type || 'TASK') as WorkItemType,
      title: item.name || item.title || '',
      description: item.description,
      priority: item.priority || 'Normal',
      statusId: item.status_id,
      statusName: item.status_name,
      dueDate: item.due_date || undefined,
      listId: item.list_id,
      creatorId: item.created_by,
      creatorName: item.creator_name,
      creatorAvatar: item.creator_avatar,
      assigneeId: item.assignee_id,
      assigneeName: item.assignee_name,
      assigneeAvatar: item.assignee_avatar,
      workflowId: item.workflow_id,
      currentStateId: item.current_state_id,
      currentState: item.state_name
        ? {
            id: item.current_state_id,
            code: item.state_code || '',
            name: item.state_name,
            color: item.state_color || '#6B7280',
            isInitial: !!item.is_initial,
            isTerminal: !!item.is_terminal,
            position: item.state_position || 0,
          }
        : undefined,
      sla: item.sla_status
        ? {
            id: item.sla_instance_id || 0,
            status: item.sla_status,
            startedAt: item.sla_started_at || '',
            deadlineAt: item.sla_deadline_at || '',
            warningSent: !!item.sla_warning_sent,
          }
        : undefined,
      version: item.version || 1,
      createdAt: item.created_at || '',
      updatedAt: item.updated_at || '',
      listName: item.list_name || undefined,
      spaceName: item.space_name || undefined,
      assigneeNames: item.assignee_names || undefined,
    };
  }
}

const mapComment = (c: any): WorkComment => ({
  id: c.comment_id,
  userId: c.user_id,
  userName: c.user_name || 'Thành viên',
  content: c.content || '',
  createdAt: c.created_at,
});
