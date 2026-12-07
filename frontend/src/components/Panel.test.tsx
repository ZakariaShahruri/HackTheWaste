import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Panel } from "./Panel";

describe("Panel", () => {
  it("makes the title the heading and keeps the eyebrow as context", () => {
    render(<Panel eyebrow="Streets to clean up" title="Lowest scoring spots near you" />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Lowest scoring spots near you");
    expect(screen.getByText("Streets to clean up").tagName).toBe("P");
  });

  it("uses a lone eyebrow as the heading, so every panel has one", () => {
    render(<Panel eyebrow="Clan rankings" />);

    expect(screen.getByRole("heading", { level: 2, name: "Clan rankings" })).toHaveClass("panel-eyebrow");
  });

  it("renders no header row when there is nothing to put in it", () => {
    const { container } = render(<Panel>Body</Panel>);

    expect(container.querySelector(".panel-header")).toBeNull();
  });
});
