import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MapLegend } from "./MapLegend";

function onScreen({ small }: { small: boolean }) {
  vi.stubGlobal("matchMedia", () => ({ matches: small }));
}

const isOpen = () => screen.getByRole<HTMLDetailsElement>("group").open;

describe("MapLegend", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("starts open on a wide screen", () => {
    onScreen({ small: false });
    render(<MapLegend title="Severity">key</MapLegend>);
    expect(isOpen()).toBe(true);
  });

  it("starts folded on a phone", () => {
    onScreen({ small: true });
    render(<MapLegend title="Severity">key</MapLegend>);
    expect(isOpen()).toBe(false);
  });

  it("can start folded on a wide screen too", () => {
    onScreen({ small: false });
    render(<MapLegend title="Severity" folded>key</MapLegend>);
    expect(isOpen()).toBe(false);
  });
});
