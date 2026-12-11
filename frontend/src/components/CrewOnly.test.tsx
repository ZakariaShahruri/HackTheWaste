import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { Role } from "../api/types";
import { AuthContext, type AuthContextType } from "../context/auth";
import { CrewOnly } from "./CrewOnly";

function renderAs(role: Role | null, login = vi.fn().mockResolvedValue(undefined)) {
  const user = role && { id: 1, email: "a@b.be", role, points: 0, token: "t" };
  render(
    <AuthContext value={{ user, login, loading: false } as unknown as AuthContextType}>
      <MemoryRouter>
        <CrewOnly title="Work orders" about="Crews see their jobs here.">
          the queue
        </CrewOnly>
      </MemoryRouter>
    </AuthContext>,
  );
  return login;
}

describe("CrewOnly", () => {
  it("lets crews in", () => {
    renderAs("CREW");
    expect(screen.getByText("the queue")).toBeInTheDocument();
  });

  it("explains the page to visitors and logs them in as the demo crew", async () => {
    const login = renderAs(null);
    expect(screen.queryByText("the queue")).toBeNull();
    expect(screen.getByText("Crews see their jobs here.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Log in as the demo crew" }));
    expect(login).toHaveBeenCalledWith("crew@leuvengo.demo", "cleanleuven");
  });

  it("offers a student to switch accounts", () => {
    renderAs("USER");
    expect(screen.queryByText("the queue")).toBeNull();
    expect(screen.getByRole("button", { name: "Switch to the demo crew" })).toBeInTheDocument();
  });

  it("says so when the demo account doesn't work", async () => {
    renderAs(null, vi.fn().mockRejectedValue(new Error("nope")));
    await userEvent.click(screen.getByRole("button", { name: "Log in as the demo crew" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't log in as the demo crew");
  });
});
