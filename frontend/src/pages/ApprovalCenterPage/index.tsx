import React, { useEffect, useState } from "react";
import { Table, Tag, Button, Modal, Input, message, Tabs, Form, Select } from "antd";
import { CheckCircle, XCircle, Clock, ShieldCheck, AlertCircle, Plus, FileText, Lock } from "lucide-react";
import { getPendingApprovals, makeApprovalDecision, type ApprovalItem } from "@/api/approvals";
import { createWorkItem, getMyWork, type WorkItemSummary } from "@/api/workItems";
import { useCapabilities } from "@/hooks/useCapabilities";

const ApprovalCenterPage: React.FC = () => {
  const { capabilities, currentRole } = useCapabilities();
  const canApprove = capabilities.can_approve;

  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [myRequests, setMyRequests] = useState<WorkItemSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);
  const [decisionModalOpen, setDecisionModalOpen] = useState(false);
  const [decisionType, setDecisionType] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [decisionNote, setDecisionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Request submission modal (Mọi nhân viên đều có thể gửi đề xuất nội bộ)
  const [createRequestOpen, setCreateRequestOpen] = useState(false);
  const [creatingRequest, setCreatingRequest] = useState(false);
  const [reqForm] = Form.useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appRes, myWorkRes] = await Promise.all([
        canApprove ? getPendingApprovals().catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
        getMyWork().catch(() => null),
      ]);
      if (appRes?.data) {
        setApprovals(appRes.data);
      }
      if (myWorkRes?.data?.buckets) {
        const b = myWorkRes.data.buckets;
        const all = [...b.overdue, ...b.today, ...b.in_progress, ...b.waiting, ...b.completed];
        setMyRequests(all.filter((item) => item.type === "REQUEST"));
      }
    } catch (err: any) {
      message.error(err?.message || "Không thể tải dữ liệu phê duyệt & yêu cầu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [canApprove]);

  const handleOpenDecision = (item: ApprovalItem, type: "APPROVED" | "REJECTED") => {
    setSelectedItem(item);
    setDecisionType(type);
    setDecisionNote("");
    setDecisionModalOpen(true);
  };

  const handleConfirmDecision = async () => {
    if (!selectedItem) return;
    try {
      setSubmitting(true);
      await makeApprovalDecision(selectedItem.approval_id, {
        status: decisionType,
        decisionNote,
      });
      message.success(
        decisionType === "APPROVED" ? "Đã phê duyệt yêu cầu thành công" : "Đã từ chối yêu cầu"
      );
      setDecisionModalOpen(false);
      fetchData();
    } catch (err: any) {
      if (err?.status === 409) {
        message.warning(err?.message || "Phiếu này đã được người khác xử lý trước đó.");
        setDecisionModalOpen(false);
        fetchData();
      } else {
        message.error(err?.message || "Xử lý thất bại");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateRequest = async (values: any) => {
    try {
      setCreatingRequest(true);
      await createWorkItem({
        title: values.title,
        description: values.description,
        work_item_type: "REQUEST",
        priority: values.priority || "Normal",
      });
      message.success("Đã gửi đề xuất nội bộ thành công!");
      setCreateRequestOpen(false);
      reqForm.resetFields();
      fetchData();
    } catch (err: any) {
      message.error(err?.message || "Không thể gửi đề xuất");
    } finally {
      setCreatingRequest(false);
    }
  };

  const approvalColumns = [
    {
      title: "Yêu cầu / Work Item",
      key: "task_name",
      render: (_: any, record: ApprovalItem) => (
        <div className="space-y-1.5">
          <div>
            <div className="text-[14px] font-semibold leading-snug text-[#1C1B18]">{record.task_name}</div>
            <div className="mt-0.5 text-[13px] text-[#575652] line-clamp-1">
              {record.task_description || "Không có mô tả"}
            </div>
          </div>
          {record.request_note && (
            <div className="border-l-2 border-[#0E7C74]/45 bg-[#F5F4F0] px-3 py-1.5 rounded-r-md text-[13px] leading-relaxed text-[#3B3A36]">
              {record.request_note}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {record.incident_id && (
              <span className="inline-flex items-center rounded-md border border-[#ECC8C4] bg-[#FDF0EE] px-2 py-0.5 text-[12px] font-medium text-[#A6362C]">
                Sự cố #{record.incident_id}
              </span>
            )}
            {record.incident_id && (record.asset_name || record.asset_code) && (
              <span className="inline-flex items-center rounded-md border border-[#E6E4DD] bg-[#F5F4F0] px-2 py-0.5 text-[12px] font-medium text-[#4A4945]">
                Máy: {record.asset_name || record.asset_code}
              </span>
            )}
            <Tag
              color={record.work_item_type === "INCIDENT" ? "error" : "default"}
              className="m-0"
            >
              {record.work_item_type}
            </Tag>
            <Tag color={record.priority === "Urgent" ? "warning" : "default"} className="m-0">
              {record.priority}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: "Người đề xuất",
      key: "requester",
      render: (_: any, record: ApprovalItem) => (
        <div className="flex items-center gap-2.5">
          {record.requester_avatar ? (
            <img src={record.requester_avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-[#E6E4DD]" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#E8F3F1] border border-[#C2DFDC] text-[#0E7C74] flex items-center justify-center text-xs font-semibold shrink-0">
              {record.requester_name?.charAt(0) || "U"}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium text-[#1C1B18]">{record.requester_name}</div>
            <div className="text-[12.5px] text-[#575652]">{record.requester_email}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Thời gian gửi",
      dataIndex: "created_at",
      key: "created_at",
      render: (val: string) => (
        <span className="text-[13px] text-[#575652] inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#73716C]" />
          {new Date(val).toLocaleString("vi-VN")}
        </span>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_: any, record: ApprovalItem) => (
        <div className="flex items-center gap-2">
          <Button
            type="primary"
            size="middle"
            icon={<CheckCircle className="w-3.5 h-3.5 inline mr-1" />}
            onClick={() => handleOpenDecision(record, "APPROVED")}
          >
            Duyệt
          </Button>
          <Button
            size="middle"
            icon={<XCircle className="w-3.5 h-3.5 inline mr-1" />}
            className="!border-[#E6C5C1] !bg-[#FDF5F4] !text-[#A6362C] hover:!border-[#D9A7A1] hover:!bg-[#FAEAE7]"
            onClick={() => handleOpenDecision(record, "REJECTED")}
          >
            Từ chối
          </Button>
        </div>
      ),
    },
  ];

  const requestColumns = [
    {
      title: "Tiêu đề đề xuất",
      key: "title",
      render: (_: any, item: WorkItemSummary) => (
        <div>
          <div className="text-[14px] font-semibold text-[#1C1B18]">{item.title}</div>
          <div className="mt-0.5 text-[13px] text-[#575652] line-clamp-1">{item.description || "Không có mô tả"}</div>
        </div>
      ),
    },
    {
      title: "Ưu tiên",
      dataIndex: "priority",
      key: "priority",
      render: (p: string) => <Tag color={p === "Urgent" ? "error" : p === "High" ? "warning" : "default"}>{p}</Tag>,
    },
    {
      title: "Trạng thái",
      key: "state",
      render: (_: any, item: WorkItemSummary) => (
        <Tag color={item.state_color || "default"}>{item.current_state_name || "Đang xử lý"}</Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "created_at",
      key: "created_at",
      render: (v: string) => <span className="text-[13px] text-[#575652] tabular-nums">{new Date(v).toLocaleString("vi-VN")}</span>,
    },
  ];

  const tabItems = [
    ...(canApprove
      ? [
          {
            key: "pending",
            label: (
              <span className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Chờ tôi phê duyệt ({approvals.length})
              </span>
            ),
            children: (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-3">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#0E7C74]" />
                  <div className="text-[13px] font-medium text-[#575652]">
                    Các đề xuất cấp phát vật tư, tạm ứng và bước nghiệm thu sự cố đều được kiểm tra phân quyền &amp; chống duyệt trùng (409 Conflict) ở máy chủ.
                  </div>
                </div>
                <div className="w-full overflow-hidden rounded-xl border border-[#E6E4DD] bg-white">
                  <Table
                    dataSource={approvals}
                    columns={approvalColumns}
                    rowKey="approval_id"
                    loading={loading}
                    scroll={{ x: 860 }}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: "Hiện không có yêu cầu nào chờ bạn phê duyệt." }}
                  />
                </div>
              </div>
            ),
          },
        ]
      : []),
    {
      key: "my-requests",
      label: (
        <span className="flex items-center gap-1.5 font-semibold">
          <FileText className="w-4 h-4" />
          Đề xuất nội bộ của tôi ({myRequests.length})
        </span>
      ),
      children: (
        <div className="space-y-4">
          {!canApprove && (
            <div className="flex items-center gap-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-3">
              <Lock className="h-4 w-4 shrink-0 text-[#575652]" />
              <div className="text-[13px] font-medium text-[#575652]">
                Vai trò hiện tại của bạn là <strong className="uppercase text-[#1C1B18]">{currentRole}</strong>. Bạn có thể tạo và theo dõi đề xuất của mình; quyền Phê duyệt / Từ chối dành cho Quản lý hoặc Trưởng bộ phận.
              </div>
            </div>
          )}
          <div className="w-full overflow-hidden rounded-xl border border-[#E6E4DD] bg-white">
            <Table
              dataSource={myRequests}
              columns={requestColumns}
              rowKey="id"
              loading={loading}
              scroll={{ x: 720 }}
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: "Bạn chưa gửi đề xuất nội bộ nào." }}
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F4F3EF]">
      {/* Top Header Bar — đồng bộ Flowse 2.0 Warm Minimal */}
      <header className="shrink-0 border-b border-[#E6E4DD] bg-[#FAF9F7] px-6 py-4 2xl:px-8">
        <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C2DFDC] bg-[#E8F3F1] text-[#0E7C74]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="m-0 text-xl font-bold tracking-tight text-[#1C1B18]">
                  {canApprove ? "Yêu cầu & Trung tâm Phê duyệt" : "Đề xuất & Yêu cầu Nội bộ"}
                </h1>
                <span className="rounded-md border border-[#E6E4DD] bg-[#EFECE6] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#575652]">
                  {currentRole}
                </span>
              </div>
              <p className="mt-0.5 mb-0 text-[13px] font-normal text-[#575652]">
                {canApprove
                  ? "Phê duyệt đề xuất cấp vật tư, yêu cầu nội bộ và theo dõi các phiếu đã gửi."
                  : "Tạo đề xuất cấp thiết bị, vật tư hoặc yêu cầu nội bộ gửi lên Quản lý."}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Button onClick={fetchData} loading={loading}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<Plus className="w-4 h-4 inline mr-1" />}
              onClick={() => setCreateRequestOpen(true)}
            >
              Tạo đề xuất mới
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 py-5 2xl:px-8">
        <div className="mx-auto w-full max-w-[1680px]">
          <Tabs
            className="w-full"
            defaultActiveKey={canApprove ? "pending" : "my-requests"}
            items={tabItems}
          />
        </div>
      </main>

      <Modal
        title={decisionType === "APPROVED" ? "Xác nhận Phê duyệt" : "Xác nhận Từ chối"}
        open={decisionModalOpen}
        onCancel={() => setDecisionModalOpen(false)}
        onOk={handleConfirmDecision}
        confirmLoading={submitting}
        okText={decisionType === "APPROVED" ? "Phê duyệt" : "Từ chối"}
        okButtonProps={{
          danger: decisionType === "REJECTED",
        }}
      >
        <div className="space-y-4 py-2">
          <p className="text-[14px] text-[#575652]">
            Bạn đang {decisionType === "APPROVED" ? "phê duyệt" : "từ chối"} yêu cầu:{" "}
            <span className="font-semibold text-[#1C1B18]">{selectedItem?.task_name}</span>
          </p>
          {selectedItem?.incident_id && (
            <div className="p-3 rounded-xl bg-[#E8F3F1] border border-[#C2DFDC] text-[13px] text-[#0A625B]">
              <strong>Liên thông sự cố #{selectedItem.incident_id}:</strong>{" "}
              {decisionType === "APPROVED"
                ? "Hệ thống sẽ tự động chuyển Sự cố về trạng thái Đang khắc phục và bù giờ SLA tương ứng thời gian chờ duyệt."
                : "Hệ thống sẽ kích hoạt lại tiến độ và ghi nhận từ chối cấp linh kiện."}
            </div>
          )}
          <div>
            <label className="block text-[12px] font-semibold text-[#575652] uppercase tracking-wider mb-1">
              Ghi chú quyết định (tùy chọn)
            </label>
            <Input.TextArea
              rows={3}
              placeholder="Nhập lý do hoặc chỉ đạo thêm..."
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      <Modal
        title="Tạo Đề xuất / Yêu cầu Nội bộ mới"
        open={createRequestOpen}
        onCancel={() => setCreateRequestOpen(false)}
        onOk={() => reqForm.submit()}
        confirmLoading={creatingRequest}
        okText="Gửi đề xuất"
        cancelText="Hủy"
      >
        <Form form={reqForm} layout="vertical" onFinish={handleCreateRequest} initialValues={{ priority: "Normal" }}>
          <Form.Item name="title" label="Tiêu đề đề xuất" rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}>
            <Input placeholder="Vd: Xin cấp laptop cho nhân sự mới, Tạm ứng công tác..." />
          </Form.Item>
          <Form.Item name="priority" label="Mức độ ưu tiên">
            <Select>
              <Select.Option value="Low">Thấp (Low)</Select.Option>
              <Select.Option value="Normal">Bình thường (Normal)</Select.Option>
              <Select.Option value="High">Cao (High)</Select.Option>
              <Select.Option value="Urgent">Khẩn cấp (Urgent)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="Nội dung chi tiết & Lý do">
            <Input.TextArea rows={3} placeholder="Nhập thông số, chi phí dự kiến, thời hạn cần..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ApprovalCenterPage;
