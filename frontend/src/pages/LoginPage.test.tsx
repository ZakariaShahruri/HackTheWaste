import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../api/http";
import type { AuthUser } from "../api/types";
import LoginPage from "./LoginPage";

const { auth } = vi.hoisted(() => ({ auth: { login: vi.fn(), loading: false } }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));

const crew: AuthUser = { id: 1, email: "crew@leuvengo.demo", role: "CREW", points: 0, token: "t" };
const student: AuthUser = { id: 2, email: "an@kuleuven.be", role: "USER", points: 57, token: "t" };

/** The login page, and the address it sends the visitor to afterwards. */
function renderWithLanding(state?: unknown) {
  const Address = () => {
    const { pathname, search } = useLocation();
    return <p>{pathname + search}</p>;
  };
  render(
    <MemoryRouter initialEntries={[{ pathname: "/login", state }]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Address />} />
      </Routes>
    </MemoryRouter>,
  );
}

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
    auth.login.mockResolvedValue(crew);
    renderPage();

    await userEvent.click(screen.getByRole("button", { name: "Fill in the demo crew login" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(auth.login).toHaveBeenCalledWith("crew@leuvengo.demo", "cleanleuven");
  });

  it("goes back to the exact address it was opened from", async () => {
    auth.login.mockResolvedValue(crew);
    renderWithLanding({ from: { pathname: "/report", search: "?via=browser" } });
    await userEvent.click(screen.getByRole("button", { name: "Fill in the demo crew login" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("/report?via=browser")).toBeInTheDocument();
  });

  it("takes the crew to the work orders, as the demo note promises", async () => {
    auth.login.mockResolvedValue(crew);
    renderWithLanding();
    await userEvent.click(screen.getByRole("button", { name: "Fill in the demo crew login" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("/pro/operations")).toBeInTheDocument();
  });

  it("takes a student to their dashboard", async () => {
    auth.login.mockResolvedValue(student);
    renderWithLanding();
    await userEvent.type(screen.getByLabelText("Email"), student.email);
    await userEvent.type(screen.getByLabelText("Password"), "secret-password");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("/student")).toBeInTheDocument();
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
