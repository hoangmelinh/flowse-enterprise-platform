import React, { useEffect, useState } from "react";
import { Table, Tag, Button, Modal, Form, Input, Select, message, Image, Tooltip, Segmented, Drawer } from "antd";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, Plus, Clock, Wrench, CheckCircle2, PackagePlus, UserCheck, Timer, Gauge, Sparkles, ExternalLink } from "lucide-react";
import { getIncidents, reportIncident, getDowntimeStats, type IncidentItem, type DowntimeStats } from "@/api/incidents";
import { getAssets, type Asset } from "@/api/assets";
import { SLABadge } from "@/components/SLABadge";
import { WorkflowTransitionBar } from "@/components/WorkflowTransitionBar";
import { RequestPartsModal } from "./components/RequestPartsModal";
import { AIAnalyticsModal } from "./components/AIAnalyticsModal";
import { getFileUrl } from "@/utils/imageUrl";
import { useRealtimeEvents } from "@/hooks/useRealtimeEvents";
import { getSocket } from "@/services/socket";
import { useCapabilities } from "@/hooks/useCapabilities";

const CMS_URL = import.meta.env.VITE_CMS_URL || "http://localhost:5174";

const IncidentHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { capabilities, canAccessCms, context } = useCapabilities();
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [downtimeStats, setDowntimeStats] = useState<DowntimeStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [partsModalOpen, setPartsModalOpen] = useState(false);
  const [aiAnalyticsModalOpen, setAiAnalyticsModalOpen] = useState(false);
  const [selectedIncidentForParts, setSelectedIncidentForParts] = useState<IncidentItem | null>(null);
  const [focusedIncident, setFocusedIncident] = useState<IncidentItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [period, setPeriod] = useState<string>("month");
  const [form] = Form.useForm();
  // Sự cố vừa đến qua realtime: tô sáng vài giây để quản lý nhìn thấy ngay
  const [freshIds, setFreshIds] = useState<number[]>([]);
  const [live, setLive] = useState(() => getSocket().connected);

  useEffect(() => {
    const socket = getSocket();
    const on = () => setLive(true);
    const off = () => setLive(false);
    socket.on("connect", on);
    socket.on("disconnect", off);
    setLive(socket.connected);
    return () => {
      socket.off("connect", on);
      socket.off("disconnect", off);
    };
  }, []);

  // quiet: tải lại khi có sự kiện realtime, không nháy loading cả bảng
  const fetchData = async (targetPeriod: string = period, quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const [incRes, assetRes, statsRes] = await Promise.all([
        getIncidents(),
        getAssets(),
        getDowntimeStats(targetPeriod).catch(() => null),
      ]);
      if (incRes?.data) setIncidents(incRes.data);
      if (assetRes?.data) setAssets(assetRes.data);
      if (statsRes?.data) setDowntimeStats(statsRes.data);
    } catch (err: any) {
      message.error(err?.message || "Lỗi khi tải dữ liệu sự cố");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(period);
  }, [period]);

  // Tự động nhận diện query param incidentId / taskId / severity / sla để lọc & mở chi tiết (Deeplink)
  const targetIncidentId = searchParams.get("incidentId");
  const targetTaskId = searchParams.get("taskId");
  const severityFilter = searchParams.get("severity");
  const slaFilter = searchParams.get("sla");

  const filteredIncidents = incidents.filter((item) => {
    if (severityFilter && item.severity !== severityFilter) return false;
    if (slaFilter && item.sla_status !== slaFilter) return false;
    return true;
  });

  useEffect(() => {
    if (incidents.length > 0) {
      if (targetIncidentId) {
        const found = incidents.find((i) => String(i.incident_id) === String(targetIncidentId));
        if (found) setFocusedIncident(found);
      } else if (targetTaskId) {
        const found = incidents.find((i) => String(i.task_id) === String(targetTaskId));
        if (found) setFocusedIncident(found);
      }
    }
  }, [incidents, targetIncidentId, targetTaskId]);

  // Lắng nghe sự kiện Realtime Socket.IO: Tự động cập nhật bảng không cần F5
  useRealtimeEvents({
    onIncidentCreated: (newInc: any) => {
      // 1. Tự động chèn dòng sự cố mới lên đầu bảng
      setIncidents((prev) => {
        if (prev.some((item) => item.incident_id === newInc.incident_id)) return prev;
        return [newInc, ...prev];
      });

      // 2. Phát thông báo Toast nổi bật
      const where = newInc.asset_code ? ` · ${newInc.asset_code}${newInc.asset_name ? ` ${newInc.asset_name}` : ""}` : "";
      const who = newInc.reporter_name ? ` (${newInc.reporter_name} báo)` : "";
      if (newInc.severity === "CRITICAL" || newInc.severity === "HIGH") {
        message.error(`🚨 [${newInc.severity}] Sự cố mới: ${newInc.task_name}${where}${who}`);
      } else {
        message.warning(`⚡ Sự cố mới: ${newInc.task_name}${where}${who}`);
      }
      setFreshIds((ids) => [...ids, newInc.incident_id]);
      setTimeout(() => setFreshIds((ids) => ids.filter((id) => id !== newInc.incident_id)), 8000);

      // Kéo lại bảng (đủ cột) và số liệu KPI ngầm
      fetchData(period, true);
    },

    onWorkflowTransitioned: (transition: any) => {
      // Tự động đổi màu Tag trạng thái trên bảng
      setIncidents((prev) =>
        prev.map((item) =>
          item.task_id === transition.task_id
            ? {
                ...item,
                state_code: transition.current_state,
                state_name: transition.current_state_name || transition.current_state,
              }
            : item
        )
      );

      // Nếu đang mở Drawer xem chi tiết thì cập nhật luôn Drawer
      setFocusedIncident((cur) => {
        if (cur && cur.task_id === transition.task_id) {
          return {
            ...cur,
            state_code: transition.current_state,
            state_name: transition.current_state_name || transition.current_state,
          };
        }
        return cur;
      });

      // KPI (downtime, tỉ lệ đạt SLA) đổi theo trạng thái nên tải lại ngầm
      fetchData(period, true);

      message.info(
        `🔄 Sự cố #${transition.incident_id || transition.task_id} đã chuyển sang [${transition.current_state_name || transition.current_state}] bởi ${transition.actor_name || "Kỹ thuật viên"}`
      );
    },
  });

  const handleCreateIncident = async (values: any) => {
    try {
      setSubmitting(true);
      await reportIncident({
        title: values.title,
        symptom: values.symptom,
        asset_id: values.asset_id,
        severity: values.severity,
      });
      message.success("Báo cáo sự cố thành công!");
      setCreateModalOpen(false);
      form.resetFields();
      fetchData();
    } catch (err: any) {
      message.error(err?.message || "Không thể tạo sự cố");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: "Mã & Tên sự cố",
      key: "name",
      fixed: "left" as const,
      width: 240,
      render: (_: any, record: IncidentItem) => (
        <div>
          <div className="text-[14px] font-semibold text-[#1C1B18]">{record.task_name}</div>
          <div className="mt-0.5 text-[13px] text-[#575652] line-clamp-1">{record.symptom}</div>
          <div className="mt-1 text-[12.5px] text-[#73716C]">
            {record.asset_name ? `Thiết bị: ${record.asset_code} (${record.asset_name})` : "Sự cố chung"}
          </div>
        </div>
      ),
    },
    {
      title: "Mức độ",
      dataIndex: "severity",
      key: "severity",
      width: 105,
      render: (severity: string) => {
        const color =
          severity === "CRITICAL"
            ? "red"
            : severity === "HIGH"
            ? "orange"
            : severity === "MEDIUM"
            ? "gold"
            : "blue";
        return <Tag color={color}>{severity}</Tag>;
      },
    },
    {
      title: "Trạng thái",
      key: "state",
      width: 160,
      render: (_: any, record: IncidentItem) => (
        <Tag color={record.state_color || "default"}>
          {record.state_name || record.state_code || "REPORTED"}
        </Tag>
      ),
    },
    {
      title: "Cam kết SLA",
      key: "sla",
      width: 180,
      render: (_: any, record: IncidentItem) => (
        <SLABadge
          status={record.sla_status || "IN_SLA"}
          stateCode={record.state_code}
          deadlineAt={record.sla_deadline_at}
          startedAt={record.sla_started_at}
        />
      ),
    },
    {
      title: "Người báo / Xử lý",
      key: "reporter",
      width: 165,
      render: (_: any, record: IncidentItem) => (
        <div>
          <div className="text-[13.5px] font-medium text-[#1C1B18]">{record.reporter_name || "N/A"}</div>
          <div className="flex items-center gap-1 text-[12.5px] text-[#575652] tabular-nums">
            <Clock className="h-3 w-3 text-[#73716C]" />
            {new Date(record.reported_at).toLocaleString("vi-VN")}
          </div>
          {record.assignee_name && (
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-[#C2DFDC] bg-[#E8F3F1] px-2 py-0.5 text-[12px] font-medium text-[#0E7C74]">
              <UserCheck size={12} className="text-[#0E7C74]" />
              <span>KTV: {record.assignee_name}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Downtime",
      key: "downtime",
      width: 120,
      render: (_: any, record: IncidentItem) => {
        if (record.resolved_at && record.downtime_minutes != null) {
          const hours = Math.floor(record.downtime_minutes / 60);
          const mins = record.downtime_minutes % 60;
          const label = hours > 0 ? `${hours}h ${mins}p` : `${mins} phút`;
          return (
            <div>
              <Tag color="volcano" className="font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <Timer size={12} /> {label}
              </Tag>
              <div className="text-[12px] text-[#73716C] mt-1 tabular-nums">
                Phục hồi: {new Date(record.resolved_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          );
        }
        if (record.state_code === "RESOLVED" || record.state_code === "CLOSED") {
          return <Tag color="green">Đã phục hồi</Tag>;
        }
        return (
          <Tag color="processing" className="text-gray-500 inline-flex items-center gap-1">
            <Clock size={11} /> Đang tính giờ...
          </Tag>
        );
      },
    },
    {
      title: "Bằng chứng & AI",
      key: "evidence",
      width: 170,
      render: (_: any, record: IncidentItem) => {
        const hasEvidence = record.resolved_evidence_urls && record.resolved_evidence_urls.length > 0;
        if (!hasEvidence) {
          return (
            <span className="text-[12.5px] text-[#73716C] italic">
              {record.state_code === "RESOLVED" || record.state_code === "CLOSED" ? "Chưa có ảnh" : "-"}
            </span>
          );
        }

        const isVerified = record.ai_evidence_status === "VERIFIED";
        const isWarning = record.ai_evidence_status === "WARNING";

        return (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Image.PreviewGroup>
                {record.resolved_evidence_urls!.map((url, idx) => (
                  <Image
                    key={idx}
                    src={getFileUrl(url)}
                    alt="Bằng chứng"
                    width={44}
                    height={44}
                    className="rounded-lg object-cover border border-gray-200 dark:border-gray-700 shadow-xs hover:opacity-90"
                  />
                ))}
              </Image.PreviewGroup>
            </div>

            {/* AI Status Badge */}
            {isVerified && (
              <Tooltip title={record.ai_evidence_feedback || "AI nhận diện chi tiết máy móc hợp lệ"}>
                <Tag color="success" className="text-[10px] px-1.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-help">
                  <Sparkles size={10} className="text-emerald-500" /> AI Đạt{typeof record.ai_evidence_score === "number" ? ` (${record.ai_evidence_score}%)` : ""}
                </Tag>
              </Tooltip>
            )}

            {isWarning && (
              <Tooltip title={record.ai_evidence_feedback || "AI phát hiện nghi vấn về ảnh hiện trường, cần Quản đốc thẩm định"}>
                <Tag color="warning" className="text-[10px] px-1.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-help font-medium">
                  <AlertTriangle size={10} className="text-amber-600" /> AI Cảnh báo ({record.ai_evidence_score || 25}%)
                </Tag>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: "Quy trình FSM & Thao tác",
      key: "actions",
      fixed: "right" as const,
      width: 320,
      render: (_: any, record: IncidentItem) => {
        const canRequestParts = record.state_code === "IN_PROGRESS" && capabilities.can_execute_repair;
        return (
          <div className="space-y-2">
            <WorkflowTransitionBar
              taskId={record.task_id}
              taskName={record.task_name}
              assetName={record.asset_name || record.asset_code}
              symptom={record.symptom}
              currentStateCode={record.state_code}
              onTransitionSuccess={fetchData}
              size="small"
            />
            {canRequestParts && (
              <div>
                <Button
                  size="small"
                  className="inline-flex items-center text-[#8F5710] bg-[#FBF5EA] hover:bg-[#F5E9D3] border-[#EADAC0] text-[12px] font-medium"
                  icon={<PackagePlus size={13} className="mr-1 text-[#8F5710]" />}
                  onClick={() => {
                    setSelectedIncidentForParts(record);
                    setPartsModalOpen(true);
                  }}
                >
                  Xin cấp vật tư (Tạm dừng SLA)
                </Button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#F4F3EF]">
      {/* Top Header Bar — đồng bộ Flowse 2.0 Warm Minimal */}
      <header className="shrink-0 border-b border-[#E6E4DD] bg-[#FAF9F7] px-6 py-4 2xl:px-8">
        <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#ECC8C4] bg-[#FDF0EE] text-[#B53D33]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="m-0 flex items-center gap-2 text-xl font-bold tracking-tight text-[#1C1B18]">
                Quản lý Sự cố Hiện trường
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${live ? "bg-[#E8F5EC] text-[#1E7A3C]" : "bg-[#F1F0EC] text-[#77756F]"}`}
                  title={live ? "Đang nhận sự cố mới theo thời gian thực" : "Mất kết nối realtime, đang thử kết nối lại"}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-[#22A04B] animate-pulse" : "bg-[#A8A69F]"}`} />
                  {live ? "Trực tiếp" : "Ngoại tuyến"}
                </span>
              </h1>
              <p className="mt-0.5 mb-0 text-[13px] font-normal text-[#575652]">
                Tiếp nhận, phân loại và điều phối xử lý sự cố thiết bị nhà xưởng kết nối SLA thời gian thực.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {canAccessCms && (
              <Button
                icon={<ExternalLink className="w-4 h-4 inline mr-1" />}
                onClick={() =>
                  window.open(
                    context?.current_workspace_id
                      ? `${CMS_URL}/?workspaceId=${context.current_workspace_id}`
                      : CMS_URL,
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
                className="border-[#B8DDD9] bg-[#E2F1EF] font-medium text-[#0E7C74] hover:bg-[#CCE6E3]"
              >
                Phân tích CMMS (CMS)
              </Button>
            )}
            <Button onClick={() => fetchData(period)} loading={loading}>
              Làm mới
            </Button>
            {capabilities.can_report_incident && (
              <Button
                type="primary"
                danger
                icon={<Plus className="w-4 h-4 inline mr-1" />}
                onClick={() => setCreateModalOpen(true)}
              >
                Báo cáo sự cố mới
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 py-5 2xl:px-8">
        <div className="mx-auto w-full max-w-[1680px] space-y-5">
          {/* Thanh Điều hướng Chu kỳ Thời gian */}
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E6E4DD] bg-white px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[12.5px] font-semibold uppercase tracking-wider text-[#575652]">
                Chu kỳ thống kê:
              </span>
              <Segmented
                value={period}
                onChange={(val) => setPeriod(val as string)}
                options={[
                  { label: "Ca hôm nay", value: "today" },
                  { label: "Tuần này", value: "week" },
                  { label: "Tháng này (Chuẩn)", value: "month" },
                  { label: "Toàn thời gian", value: "all" },
                ]}
              />
            </div>
          </div>

          {/* KPI Stats Cards (Downtime, MTTR & Hiệu suất FSM) */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Thẻ 1: Tổng thời gian dừng máy */}
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E6E4DD] bg-white p-4">
              <div className="rounded-xl border border-[#ECC8C4] bg-[#FDF0EE] p-3 text-[#B53D33]">
                <Timer className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xl font-bold text-[#1C1B18] tabular-nums">
                  {downtimeStats?.formattedTotalDowntime || "0 phút"}
                </div>
                <div className="text-[13px] font-medium text-[#575652]">Tổng Downtime phân xưởng</div>
                {downtimeStats?.topDowntimeAssets?.[0] && (
                  <div className="mt-0.5 truncate text-[12px] text-[#B53D33]">
                    Top: {downtimeStats.topDowntimeAssets[0].asset_code} ({downtimeStats.topDowntimeAssets[0].total_downtime_minutes}p)
                  </div>
                )}
              </div>
            </div>

            {/* Thẻ 2: Chỉ số MTTR */}
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E6E4DD] bg-white p-4">
              <div className="rounded-xl border border-[#EADAC0] bg-[#FBF5EA] p-3 text-[#8F5710]">
                <Gauge className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xl font-bold text-[#1C1B18] tabular-nums">
                  {downtimeStats?.mttrMinutes || 0} <span className="text-[13px] font-normal text-[#575652]">phút/sự cố</span>
                </div>
                <div className="text-[13px] font-medium text-[#575652]">MTTR (Khắc phục TB)</div>
                <div className="mt-0.5 text-[12px] text-[#73716C]">
                  Dựa trên {downtimeStats?.resolvedIncidents || 0} sự cố đã đóng
                </div>
              </div>
            </div>

            {/* Thẻ 3: Sự cố đang mở & khẩn cấp */}
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E6E4DD] bg-white p-4">
              <div className="rounded-xl border border-[#C2DFDC] bg-[#E8F3F1] p-3 text-[#0E7C74]">
                <Wrench className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xl font-bold text-[#1C1B18] tabular-nums">
                  {downtimeStats?.openIncidents ?? incidents.filter((i) => i.state_code !== "RESOLVED" && i.state_code !== "CLOSED").length}
                </div>
                <div className="text-[13px] font-medium text-[#575652]">Đang xử lý / Khắc phục</div>
                <div className="mt-0.5 text-[12px] font-medium text-[#B53D33]">
                  {incidents.filter((i) => (i.severity === "CRITICAL" || i.severity === "HIGH") && i.state_code !== "RESOLVED").length} sự cố nguy cấp
                </div>
              </div>
            </div>

            {/* Thẻ 4: Tỉ lệ đạt SLA */}
            <div className="flex items-center gap-3.5 rounded-xl border border-[#E6E4DD] bg-white p-4">
              <div className="rounded-xl border border-[#C5DFCF] bg-[#EAF4EE] p-3 text-[#1D6F42]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xl font-bold text-[#1C1B18] tabular-nums">
                  {downtimeStats && (downtimeStats.slaMetCount + downtimeStats.slaBreachedCount > 0)
                    ? `${Math.round((downtimeStats.slaMetCount / (downtimeStats.slaMetCount + downtimeStats.slaBreachedCount)) * 100)}%`
                    : "100%"}
                </div>
                <div className="text-[13px] font-medium text-[#575652]">Tỉ lệ đạt hạn SLA</div>
                <div className="mt-0.5 text-[12px] text-[#1D6F42]">
                  {downtimeStats?.slaMetCount || 0} đúng hạn / {downtimeStats?.slaBreachedCount || 0} trễ
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          {(severityFilter || slaFilter) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C2DFDC] bg-[#E8F3F1] px-4 py-2 text-[13px] text-[#0E7C74]">
              <span>
                Đang lọc danh sách sự cố:
                {severityFilter ? <strong> Mức độ = {severityFilter}</strong> : null}
                {slaFilter ? <strong> SLA = {slaFilter}</strong> : null}
                {" "}({filteredIncidents.length} sự cố)
              </span>
              <Button
                size="small"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete("severity");
                  next.delete("sla");
                  setSearchParams(next, { replace: true });
                }}
              >
                Hiển thị tất cả sự cố
              </Button>
            </div>
          )}
          <div className="w-full overflow-hidden rounded-xl border border-[#E6E4DD] bg-white">
            <Table
              dataSource={filteredIncidents}
              columns={columns}
              rowKey="incident_id"
              rowClassName={(record) => (freshIds.includes(record.incident_id) ? "incident-row-fresh" : "")}
              loading={loading}
              scroll={{ x: columns.reduce((sum, c) => sum + (c.width || 0), 0) }}
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: "Không có sự cố nào thuộc phạm vi phân xưởng của bạn." }}
              onRow={(record) => ({
                onClick: () => {
                  setFocusedIncident(record);
                  setSearchParams({ incidentId: String(record.incident_id) });
                },
                className: "cursor-pointer",
              })}
            />
          </div>
        </div>
      </main>

      {/* Modal Report Incident */}
      <Modal
        title="Báo cáo sự cố thiết bị mới"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={submitting}
        okText="Gửi báo cáo"
        zIndex={3000}
        getContainer={() => document.body}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateIncident} initialValues={{ severity: "MEDIUM" }}>
          <Form.Item name="title" label="Tiêu đề sự cố" rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}>
            <Input placeholder="Vd: Máy rung bất thường, rò rỉ dầu..." />
          </Form.Item>

          <Form.Item name="asset_id" label="Thiết bị gặp sự cố">
            <Select placeholder="Chọn thiết bị hoặc để trống nếu là sự cố chung" allowClear>
              {assets.map((a) => (
                <Select.Option key={a.asset_id} value={a.asset_id}>
                  {a.asset_code} - {a.name} ({a.location})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="severity" label="Mức độ nghiêm trọng">
            <Select>
              <Select.Option value="LOW">Thấp (LOW)</Select.Option>
              <Select.Option value="MEDIUM">Trung bình (MEDIUM)</Select.Option>
              <Select.Option value="HIGH">Cao (HIGH)</Select.Option>
              <Select.Option value="CRITICAL">Khẩn cấp (CRITICAL - SLA 60 phút)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="symptom" label="Mô tả hiện tượng / Triệu chứng" rules={[{ required: true, message: "Vui lòng mô tả hiện tượng" }]}>
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết âm thanh, đèn cảnh báo, lỗi hiển thị trên màn hình máy..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Request Spare Parts */}
      <RequestPartsModal
        open={partsModalOpen}
        incident={selectedIncidentForParts}
        onClose={() => setPartsModalOpen(false)}
        onSuccess={fetchData}
      />

      {/* Drawer Chi tiết Sự cố Đang chọn (Deeplink Focus Modal) */}
      <Drawer
        title={
          focusedIncident ? (
            <div className="flex items-center justify-between pr-4">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-gray-900 dark:text-gray-100">
                  Sự cố #{focusedIncident.incident_id}: {focusedIncident.task_name}
                </span>
                <Tag color={focusedIncident.severity === "CRITICAL" ? "red" : focusedIncident.severity === "HIGH" ? "orange" : "blue"}>
                  {focusedIncident.severity}
                </Tag>
              </div>
            </div>
          ) : (
            "Chi tiết sự cố"
          )
        }
        placement="right"
        size={580}
        zIndex={1000}
        open={!!focusedIncident}
        onClose={() => {
          setFocusedIncident(null);
          setSearchParams({});
        }}
      >
        {focusedIncident && (
          <div className="space-y-5">
            {/* 1. Trạng thái & SLA Header */}
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E6E4DD] flex items-center justify-between">
              <div>
                <div className="text-[12.5px] text-[#575652] font-medium">Trạng thái quy trình</div>
                <div className="mt-1">
                  <Tag color={focusedIncident.state_color || "default"} className="font-semibold px-2.5 py-0.5 text-[12px]">
                    {focusedIncident.state_name || focusedIncident.state_code}
                  </Tag>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[12.5px] text-[#575652] font-medium">Cam kết SLA</div>
                <div className="mt-1">
                  <SLABadge
                    status={focusedIncident.sla_status || "IN_SLA"}
                    stateCode={focusedIncident.state_code}
                    deadlineAt={focusedIncident.sla_deadline_at}
                    startedAt={focusedIncident.sla_started_at}
                  />
                </div>
              </div>
            </div>

            {/* 2. Thiết bị liên kết */}
            <div className="p-4 rounded-xl border border-[#C2DFDC] bg-[#E8F3F1]/60">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#0E7C74] mb-1.5 flex items-center gap-1.5">
                <Wrench size={14} /> Thiết bị liên quan
              </div>
              <div className="font-semibold text-[#1C1B18] text-[14.5px]">
                {focusedIncident.asset_name ? `${focusedIncident.asset_name} (${focusedIncident.asset_code})` : "Sự cố vận hành chung"}
              </div>
              <div className="text-[13px] text-[#575652] mt-0.5 flex items-center gap-2">
                <span>Phòng ban: {(focusedIncident as any).department_name || "Phân xưởng sản xuất"}</span>
              </div>
            </div>

            {/* 3. Triệu chứng & Người báo */}
            <div className="p-4 rounded-xl border border-[#E6E4DD] space-y-2 bg-white">
              <div className="text-[12px] font-semibold text-[#575652] uppercase tracking-wider">
                Mô tả hiện tượng / Triệu chứng
              </div>
              <p className="text-[14px] text-[#1C1B18] bg-[#FAF9F6] p-3 rounded-lg border border-[#EFECE6] whitespace-pre-wrap">
                {focusedIncident.symptom || "Chưa có mô tả chi tiết."}
              </p>
              <div className="pt-2 flex items-center justify-between text-[12.5px] text-[#575652] border-t border-[#EFECE6]">
                <span>Người báo: <strong className="text-[#1C1B18]">{focusedIncident.reporter_name || "N/A"}</strong></span>
                <span className="tabular-nums">Thời gian: {new Date(focusedIncident.reported_at).toLocaleString("vi-VN")}</span>
              </div>
            </div>

            {/* 4. Thao tác Quy trình FSM */}
            <div className="p-4 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] space-y-3">
              <div className="text-[12px] font-semibold text-[#575652] uppercase tracking-wider">
                Chuyển trạng thái xử lý sự cố (FSM)
              </div>
              <WorkflowTransitionBar
                taskId={focusedIncident.task_id}
                taskName={focusedIncident.task_name}
                assetName={focusedIncident.asset_name || focusedIncident.asset_code}
                symptom={focusedIncident.symptom}
                currentStateCode={focusedIncident.state_code}
                onTransitionSuccess={async () => {
                  await fetchData();
                  const res = await getIncidents();
                  if (res?.data) {
                    setIncidents(res.data);
                    const updated = res.data.find((i) => i.incident_id === focusedIncident.incident_id);
                    if (updated) setFocusedIncident(updated);
                  }
                }}
              />
              {focusedIncident.state_code === "IN_PROGRESS" && capabilities.can_execute_repair && (
                <div className="pt-2 border-t border-[#E6E4DD]">
                  <Button
                    className="w-full text-[#8F5710] bg-[#FBF5EA] hover:bg-[#F5E9D3] border-[#EADAC0] font-semibold"
                    icon={<PackagePlus size={14} className="mr-1 text-[#8F5710]" />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIncidentForParts(focusedIncident);
                      setPartsModalOpen(true);
                    }}
                  >
                    Xin cấp vật tư phụ tùng (Đóng băng SLA)
                  </Button>
                </div>
              )}
            </div>

            {/* 5. Bằng chứng nghiệm thu & Đánh giá AI */}
            {focusedIncident.resolved_evidence_urls && focusedIncident.resolved_evidence_urls.length > 0 && (
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/20 dark:bg-emerald-950/10 space-y-3">
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Ảnh bằng chứng sau khắc phục</span>
                  {focusedIncident.ai_evidence_status === "VERIFIED" && (
                    <Tag color="success" className="text-[10px]">AI Hợp lệ ({focusedIncident.ai_evidence_score || 90}%)</Tag>
                  )}
                </div>
                <div className="flex gap-2">
                  <Image.PreviewGroup>
                    {focusedIncident.resolved_evidence_urls.map((url, idx) => (
                      <Image
                        key={idx}
                        src={getFileUrl(url)}
                        alt="Bằng chứng"
                        width={80}
                        height={80}
                        className="rounded-xl object-cover border border-gray-200 dark:border-gray-700 shadow-xs"
                      />
                    ))}
                  </Image.PreviewGroup>
                </div>
                {focusedIncident.ai_evidence_feedback && (
                  <p className="text-xs text-gray-600 dark:text-gray-300 italic bg-white/60 dark:bg-gray-800/60 p-2.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                    💡 Nhận xét AI: {focusedIncident.ai_evidence_feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Pop-up Điều hành AI Executive Analytics & Thẻ Hành Động Action Cards */}
      <AIAnalyticsModal
        open={aiAnalyticsModalOpen}
        onClose={() => setAiAnalyticsModalOpen(false)}
        currentPeriod={period}
        onIncidentCreated={() => fetchData(period)}
      />
    </div>
  );
};

export default IncidentHubPage;
