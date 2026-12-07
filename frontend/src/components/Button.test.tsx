import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("is a plain button by default, so it never submits a form by accident", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onClick = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Button onClick={onClick}>Cancel</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("blocks clicks and reports that it is busy while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Sending…
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Sending…" });
    await userEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("maps variant and size to the shared button classes", () => {
    render(
      <Button variant="secondary" size="sm" block>
        Back
      </Button>,
    );

    expect(screen.getByRole("button")).toHaveClass("btn", "btn-secondary", "btn-sm", "btn-block");
  });
});
