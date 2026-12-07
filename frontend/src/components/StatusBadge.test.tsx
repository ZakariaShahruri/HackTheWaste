import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriorityBadge, StatusBadge } from "./StatusBadge";

describe("status badges", () => {
  it("shows a readable status instead of the API enum", () => {
    render(<StatusBadge status="IN_PROGRESS" />);

    expect(screen.getByText("In progress")).toHaveClass("badge-info");
  });

  it("tells screen readers a priority is a priority", () => {
    const { container } = render(<PriorityBadge priority="URGENT" />);

    expect(container).toHaveTextContent("Urgent priority");
    expect(container.querySelector(".badge")).toHaveClass("badge-danger");
  });
});
