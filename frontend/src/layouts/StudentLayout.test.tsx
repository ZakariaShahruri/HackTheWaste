import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { AuthUser } from "../api/types";
import { AuthContext, type AuthContextType } from "../context/auth";
import { StudentLayout } from "./StudentLayout";

vi.mock("../lib/whatsapp", async (original) => ({ ...(await original<object>()), isWhatsAppConfigured: () => true }));

const student: AuthUser = { id: 4, email: "an@kuleuven.be", role: "USER", points: 57, token: "t", facultyShortCode: "EKO" };

function renderShell({ user = null, at = "/student" }: { user?: AuthUser | null; at?: string } = {}) {
  return render(
    <AuthContext value={{ user, logout: vi.fn() } as unknown as AuthContextType}>
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route element={<StudentLayout />}>
            <Route path="/student" element={<h1>Dashboard</h1>} />
            <Route path="/feed" element={<h1>Feed page</h1>} />
            <Route path="/report" element={<h1>Report page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  );
}

const tabBar = () => screen.getAllByRole("navigation", { name: "Main" })[1];

describe("StudentLayout", () => {
  it("has every student page in the tab bar, with the report in the middle", () => {
    renderShell();
    const tabs = within(tabBar()).getAllByRole("link");
    expect(tabs.map((t) => t.textContent)).toEqual(["Map", "Clans", "Report", "Feed", "Rewards"]);
    expect(tabs[0]).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "City view" })).toHaveAttribute("href", "/pro");
  });

  it("keeps the points of whoever is logged in outside the menu that folds away", () => {
    renderShell({ user: student });
    const points = screen.getByRole("link", { name: "57 pts" });
    expect(points).toHaveAttribute("href", "/market");
    expect(points.querySelector("img")).toHaveAttribute("src", expect.stringContaining("EKO"));
    expect(points.closest(".topbar-menu")).toBeNull();
  });

  it("closes the menu once a link is followed", async () => {
    renderShell();
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    await userEvent.click(screen.getByRole("button", { name: "Match system theme" }));
    expect(screen.getByRole("button", { name: "Close menu" })).toBeInTheDocument();

    await userEvent.click(within(screen.getByRole("banner")).getByRole("link", { name: "Feed" }));
    expect(screen.getByRole("button", { name: "Open menu" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Feed page" })).toBeInTheDocument();
  });

  it("puts the WhatsApp button after the page, and not on the report page, which has its own", () => {
    const { unmount } = renderShell();
    const button = screen.getByRole("button", { name: "Report litter on WhatsApp" });
    expect(screen.getByRole("main").compareDocumentPosition(button)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    unmount();

    renderShell({ at: "/report" });
    expect(screen.queryByRole("button", { name: "Report litter on WhatsApp" })).not.toBeInTheDocument();
  });
});
