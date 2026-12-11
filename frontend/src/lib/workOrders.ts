import type { WorkOrderDto } from "../api/types";

const URGENCY: Record<WorkOrderDto["priority"], number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

export const isDone = (order: WorkOrderDto) => order.status === "COMPLETED";

/** The order to work through them: the most urgent first, then the one that has waited longest. */
export function byUrgency(a: WorkOrderDto, b: WorkOrderDto): number {
  return URGENCY[a.priority] - URGENCY[b.priority] || Date.parse(a.createdAt) - Date.parse(b.createdAt);
}
