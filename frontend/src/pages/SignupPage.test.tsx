import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SignupPage from "./SignupPage";

const { auth } = vi.hoisted(() => ({ auth: { register: vi.fn(), loading: false } }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));
vi.mock("../api/client", () => ({ api: { faculties: () => Promise.resolve([]) } }));

describe("SignupPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("flags a mismatched confirmation on the field instead of signing up", async () => {
    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText("Email"), "a@kuleuven.be");
    await userEvent.type(screen.getByLabelText("Password"), "cleanleuven");
    await userEvent.type(screen.getByLabelText("Confirm password"), "cleanleuvne");
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    const confirm = screen.getByLabelText("Confirm password");
    expect(confirm).toBeInvalid();
    expect(confirm).toHaveFocus();
    expect(confirm).toHaveAccessibleDescription("This doesn't match the password above");
    expect(auth.register).not.toHaveBeenCalled();
  });

  it("asks for consent on the checkbox instead of disabling the button", async () => {
    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText("Email"), "a@kuleuven.be");
    await userEvent.type(screen.getByLabelText("Password"), "cleanleuven");
    await userEvent.type(screen.getByLabelText("Confirm password"), "cleanleuven");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    const consent = screen.getByRole("checkbox");
    expect(consent).toHaveFocus();
    expect(consent).toHaveAccessibleDescription("Agree to the data use to create your account");
    expect(auth.register).not.toHaveBeenCalled();

    await userEvent.click(consent);
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(auth.register).toHaveBeenCalledWith("a@kuleuven.be", "cleanleuven", undefined);
  });
});

