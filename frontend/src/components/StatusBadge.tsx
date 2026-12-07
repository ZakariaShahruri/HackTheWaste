import { ChevronDown, ChevronUp, ChevronsUp, Equal, type LucideIcon } from "lucide-react";
import type { HotspotDto, WorkOrderDto } from "../api/types";
import { Badge, type BadgeTone } from "./Badge";

type Status = HotspotDto["status"] | WorkOrderDto["status"];
type Priority = WorkOrderDto["priority"];

const STATUS: Record<Status, { label: string; tone: BadgeTone }> = {
  OPEN: { label: "Open", tone: "warning" },
  ESCALATED: { label: "Escalated", tone: "danger" },
  PENDING: { label: "Pending", tone: "warning" },
  DISPATCHED: { label: "Dispatched", tone: "info" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  COMPLETED: { label: "Completed", tone: "success" },
  RESOLVED: { label: "Resolved", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
};

// An arrow per level, so priority reads apart from status without relying on colour.
const PRIORITY: Record<Priority, { label: string; tone: BadgeTone; Icon: LucideIcon }> = {
  URGENT: { label: "Urgent", tone: "danger", Icon: ChevronsUp },
  HIGH: { label: "High", tone: "warning", Icon: ChevronUp },
  MEDIUM: { label: "Medium", tone: "neutral", Icon: Equal },
  LOW: { label: "Low", tone: "neutral", Icon: ChevronDown },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, tone } = STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { label, tone, Icon } = PRIORITY[priority];
  return (
    <Badge tone={tone}>
      <Icon size={14} aria-hidden />
      {label}
      <span className="visually-hidden"> priority</span>
    </Badge>
  );
}
