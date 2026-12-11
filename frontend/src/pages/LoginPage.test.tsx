import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/http";
import LoginPage from "./LoginPage";

const { auth } = vi.hoisted(() => ({ auth: { login: vi.fn(), loading: false } }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));

function renderPage() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("logs in with the demo crew account", async () => {
    auth.login.mockResolvedValue(undefined);
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Fill in the demo crew login" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(auth.login).toHaveBeenCalledWith("crew@leuvengo.demo", "cleanleuven");
  });

  it("goes back to the exact address it was opened from", async () => {
    auth.login.mockResolvedValue(undefined);
    const Address = () => {
      const { pathname, search } = useLocation();
      return <p>{pathname + search}</p>;
    };
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: { pathname: "/report", search: "?via=browser" } } }]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Address />} />
        </Routes>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Fill in the demo crew login" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("/report?via=browser")).toBeInTheDocument();
  });

  it("announces a wrong password", async () => {
    auth.login.mockRejectedValue(new ApiError(401, "Unauthorized"));
    renderPage();

    await userEvent.type(screen.getByLabelText("Email"), "a@kuleuven.be");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password");
    expect(screen.getByRole("heading", { level: 1, name: "Welcome back" })).toBeInTheDocument();
  });

  it("explains what's missing on the fields instead of logging in", async () => {
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    const email = screen.getByLabelText("Email");
    expect(email).toBeInvalid();
    expect(email).toHaveFocus();
    expect(email).toHaveAccessibleDescription("Enter your email address");
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password");
    expect(auth.login).not.toHaveBeenCalled();
  });

  it("checks the email once the field is left, and clears the message once it's fixed", async () => {
    renderPage();
    const email = screen.getByLabelText("Email");

    await userEvent.type(email, "a@kuleuven");
    expect(email).toBeValid();
    await userEvent.tab();
    expect(email).toHaveAccessibleDescription("Enter an email address like name@kuleuven.be");

    await userEvent.type(email, ".be");
    expect(email).toBeValid();
  });
});
