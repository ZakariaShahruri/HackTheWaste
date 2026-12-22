import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import type { HotspotDto, WorkOrderDto } from "../api/types";
import { AuthContext, type AuthContextType } from "../context/auth";
import { ToastProvider } from "../context/ToastContext";
import WorkOrdersPage from "./WorkOrdersPage";

const order = (id: number, priority: WorkOrderDto["priority"], createdAt: string, status: WorkOrderDto["status"] = "DISPATCHED"): WorkOrderDto => ({
  id, hotspotId: id, planonRef: `PLN-${id}`, priority, status, createdAt, completedAt: status === "COMPLETED" ? createdAt : undefined,
});
const hotspot = (id: number, label: string, reportCount = 3) => ({ id, label, lat: 50.88, lng: 4.7, cleanliness: 30, reportCount, status: "DISPATCHED" }) as HotspotDto;

const orders = [
  order(1, "HIGH", "2026-12-10T09:00:00Z"),
  order(2, "URGENT", "2026-12-10T08:00:00Z"),
  order(3, "HIGH", "2026-12-09T09:00:00Z"),
  order(4, "LOW", "2026-12-01T09:00:00Z", "COMPLETED"),
];

const places = () => within(screen.getByRole("list")).getAllByRole("heading").map((h) => h.textContent);

describe("WorkOrdersPage", () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.spyOn(api, "workOrders").mockResolvedValue(orders);
    vi.spyOn(api, "hotspots").mockResolvedValue([hotspot(1, "Naamsestraat"), hotspot(2, "Oude Markt", 5), hotspot(3, "Vaartkom"), hotspot(4, "Parkstraat")]);
    const user = { id: 1, email: "crew@leuvengo.demo", role: "CREW", points: 0, token: "t" };
    render(
      <AuthContext value={{ user } as unknown as AuthContextType}>
        <ToastProvider>
          <MemoryRouter>
            <WorkOrdersPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthContext>,
    );
    await screen.findByRole("heading", { name: "Oude Markt" });
  });

  it("opens on what's left to do: the most urgent first, then the longest waiting", () => {
    expect(places()).toEqual(["Oude Markt", "Vaartkom", "Naamsestraat"]);
  });

  it("counts the reports a spot has now, not only those that sent the crew", () => {
    const card = screen.getByRole("heading", { name: "Oude Markt" }).closest("li")!;
    expect(within(card).getByText(/5 reports now/)).toBeInTheDocument();
  });

  it("shows the finished jobs on their own", async () => {
    await userEvent.click(screen.getByRole("button", { name: "Completed (1)" }));
    expect(places()).toEqual(["Parkstraat"]);
    expect(screen.queryByRole("button", { name: /Mark/ })).toBeNull();
    expect(screen.queryByText(/reports now/)).toBeNull();
  });

  it("confirms a finished job and takes it off the list", async () => {
    vi.spyOn(api, "completeWorkOrder").mockResolvedValue(orders[1]);
    vi.mocked(api.workOrders).mockResolvedValue(orders.filter((o) => o.id !== 2));

    await userEvent.click(screen.getByRole("button", { name: "Mark as done, Oude Markt" }));

    expect(api.completeWorkOrder).toHaveBeenCalledWith(2);
    expect(await screen.findByText("Oude Markt is done")).toBeInTheDocument();
    await waitFor(() => expect(places()).toEqual(["Vaartkom", "Naamsestraat"]));
    expect(document.body).not.toHaveFocus();
  });

  it("keeps the job and says why when completing it fails", async () => {
    vi.spyOn(api, "completeWorkOrder").mockRejectedValue(new Error("Server unreachable"));
    await userEvent.click(screen.getByRole("button", { name: "Mark as done, Oude Markt" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't complete Oude Markt");
    expect(places()).toContain("Oude Markt");
  });
});
