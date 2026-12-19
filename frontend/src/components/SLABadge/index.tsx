import React, { useEffect, useState } from "react";
import { Tag, Tooltip } from "antd";
import { Clock, AlertTriangle, CheckCircle2, PauseCircle, Flame } from "lucide-react";

interface SLABadgeProps {
  status?: "IN_SLA" | "AT_RISK" | "BREACHED" | "COMPLETED" | string;
  stateCode?: string;
  deadlineAt?: string;
  startedAt?: string;
  className?: string;
}

export const SLABadge: React.FC<SLABadgeProps> = ({
  status = "IN_SLA",
  stateCode,
  deadlineAt,
  className = "",
}) => {
  const [timeLeftStr, setTimeLeftStr] = useState<string>("");
  const isPaused = status === "PAUSED" || stateCode === "ON_HOLD_PENDING_PARTS";

  useEffect(() => {
    if (!deadlineAt || isPaused || status === "COMPLETED") {
      setTimeLeftStr("");
      return;
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const deadline = new Date(deadlineAt).getTime();
      const diff = deadline - now;

      if (diff <= 0) {
        setTimeLeftStr("Quá hạn");
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeftStr(`${hours > 0 ? `${hours}h ` : ""}${minutes}m`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // cập nhật mỗi 1 phút
    return () => clearInterval(interval);
  }, [deadlineAt, isPaused, status]);

  if (isPaused) {
    return (
      <Tooltip title="Đồng hồ SLA được tạm dừng khi chờ kho cấp phát linh kiện">
        <Tag
          icon={<PauseCircle size={13} className="mr-1 inline animate-pulse" />}
          className={`border-[#EADAC0] bg-[#FBF5EA] text-[#8F5710] font-medium px-2 py-0.5 rounded-md text-[12px] ${className}`}
        >
          PAUSED (Chờ vật tư)
        </Tag>
      </Tooltip>
    );
  }

  if (status === "BREACHED" || timeLeftStr === "Quá hạn") {
    return (
      <Tooltip title="Đã vượt quá hạn mức xử lý cam kết trong thỏa ước dịch vụ">
        <Tag
          icon={<Flame size={13} className="mr-1 inline" />}
          className={`border-[#ECC8C4] bg-[#FDF0EE] text-[#B53D33] font-medium px-2 py-0.5 rounded-md text-[12px] ${className}`}
        >
          BREACHED (Trễ hạn)
        </Tag>
      </Tooltip>
    );
  }

  if (status === "AT_RISK") {
    return (
      <Tooltip title="Thời gian còn lại dưới 20% thời hạn quy định">
        <Tag
          icon={<AlertTriangle size={13} className="mr-1 inline animate-pulse" />}
          className={`border-[#EADAC0] bg-[#FBF5EA] text-[#8F5710] font-medium px-2 py-0.5 rounded-md text-[12px] ${className}`}
        >
          AT RISK {timeLeftStr ? `(${timeLeftStr})` : ""}
        </Tag>
      </Tooltip>
    );
  }

  if (status === "COMPLETED") {
    return (
      <Tag
        icon={<CheckCircle2 size={13} className="mr-1 inline" />}
        className={`border-[#C5DFCF] bg-[#EAF4EE] text-[#1D6F42] font-medium px-2 py-0.5 rounded-md text-[12px] ${className}`}
      >
        Đạt SLA
      </Tag>
    );
  }

  return (
    <Tooltip title={deadlineAt ? `Hạn chót: ${new Date(deadlineAt).toLocaleTimeString()}` : "Trong hạn mức cam kết"}>
      <Tag
        icon={<Clock size={13} className="mr-1 inline text-[#0E7C74]" />}
        className={`border-[#C2DFDC] bg-[#E8F3F1] text-[#0E7C74] font-medium px-2 py-0.5 rounded-md text-[12px] ${className}`}
      >
        IN SLA {timeLeftStr ? `(${timeLeftStr})` : ""}
      </Tag>
    </Tooltip>
  );
};

export default SLABadge;
