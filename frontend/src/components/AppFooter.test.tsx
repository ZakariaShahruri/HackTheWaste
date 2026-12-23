import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppFooter } from "./AppFooter";

describe("AppFooter", () => {
  it("credits the maker and team, and links the hackathon in a new tab", () => {
    render(<AppFooter />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Leuven Go, made by Zakaria Shahruri as part of team ReCode · Winner of Hack the Waste 2026",
    );
    const link = screen.getByRole("link", { name: "Hack the Waste 2026" });
    expect(link).toHaveAttribute("href", "https://hackthewaste.com/2026");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
