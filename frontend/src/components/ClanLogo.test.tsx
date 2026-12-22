import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClanLogo } from "./ClanLogo";

describe("ClanLogo", () => {
  it("shows the clan's own logo when there is one", () => {
    const { container } = render(<ClanLogo code="VTK" color="#dc2626" />);

    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", expect.stringContaining("VTK"));
    expect(img).toHaveAttribute("alt", "");
  });

  it("offers a small copy, so a page full of small logos doesn't load the large ones", () => {
    const { container } = render(<ClanLogo code="VTK" size={18} />);

    const img = container.querySelector("img");
    expect(img).toHaveAttribute("srcset", expect.stringMatching(/64\/VTK.* 64w, .*VTK.* 128w/));
    expect(img).toHaveAttribute("sizes", "18px");
  });

  it("falls back to the code on the clan colour, in a readable ink", () => {
    const { container } = render(<ClanLogo code="PED" color="#0f172a" />);

    const monogram = container.querySelector(".clan-monogram");
    expect(monogram).toHaveTextContent("PED");
    expect(monogram).toHaveStyle({ background: "#0f172a", color: "#ffffff" });
    expect(container.querySelector("img")).toBeNull();
  });

  it("keeps the theme's own colours for the code when the clan colour isn't known", () => {
    const { container } = render(<ClanLogo code="PED" />);

    const monogram = container.querySelector<HTMLElement>(".clan-monogram");
    expect(monogram).toHaveTextContent("PED");
    expect(monogram!.style.background).toBe("");
  });
});
