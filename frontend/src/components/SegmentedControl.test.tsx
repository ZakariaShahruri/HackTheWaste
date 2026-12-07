import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Moon, Sun } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

describe("SegmentedControl", () => {
  it("marks the current option and reports a new pick", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="District"
        options={[
          { value: "ALL", label: "All districts" },
          { value: "Centrum", label: "Centrum" },
        ]}
        value="ALL"
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("group", { name: "District" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All districts" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Centrum" })).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(screen.getByRole("button", { name: "Centrum" }));
    expect(onChange).toHaveBeenCalledWith("Centrum");
  });

  it("names icon-only options by their label", () => {
    render(
      <SegmentedControl
        label="Theme"
        iconOnly
        options={[
          { value: "light", label: "Light theme", icon: Sun },
          { value: "dark", label: "Dark theme", icon: Moon },
        ]}
        value="dark"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Dark theme" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Light theme" })).not.toHaveTextContent("Light theme");
  });
});
