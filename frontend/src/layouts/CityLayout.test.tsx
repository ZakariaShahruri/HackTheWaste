import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "../api/types";
import { AuthContext, type AuthContextType } from "../context/auth";
import { CityLayout } from "./CityLayout";

const logout = vi.fn();
const crew: AuthUser = { id: 1, email: "crew@leuvengo.demo", role: "CREW", points: 0, token: "t" };

function renderShell(user: AuthUser | null = null) {
  render(
    <AuthContext value={{ user, logout } as unknown as AuthContextType}>
      <MemoryRouter initialEntries={["/pro"]}>
        <Routes>
          <Route path="/pro" element={<CityLayout />}>
            <Route index element={<h1>Overview page</h1>} />
            <Route path="operations" element={<h1>Work orders page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  );
}

describe("CityLayout", () => {
  beforeEach(() => {
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
  });

  it("marks the current page and switches to the student view in one click", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Work orders" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Student view" })).toHaveAttribute("href", "/student");
  });

  it("closes the drawer once a page is picked", async () => {
    renderShell();
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = screen.getByRole("dialog", { name: "Menu" });

    await userEvent.click(within(drawer).getByRole("link", { name: "Work orders" }));

    expect(drawer).not.toHaveAttribute("open");
    expect(screen.getByRole("heading", { name: "Work orders page" })).toBeInTheDocument();
  });

  it("keeps the drawer open while the theme changes", async () => {
    renderShell();
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = screen.getByRole("dialog", { name: "Menu" });
    await userEvent.click(within(drawer).getByRole("button", { name: "Match system theme" }));
    expect(drawer).toHaveAttribute("open");
  });

  it("shows who is logged in and logs them out", async () => {
    renderShell(crew);
    const logOut = screen.getByRole("button", { name: "Log out" });
    expect(logOut.parentElement).toHaveTextContent("crewCity crew");
    await userEvent.click(logOut);
    expect(logout).toHaveBeenCalledOnce();
  });
});
