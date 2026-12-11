import { describe, expect, it } from "vitest";
import { readSpot, spotLink } from "./spot";

const read = (query: string) => readSpot(new URLSearchParams(query));

describe("spot links", () => {
  it("reads back the spot it links to", () => {
    const [, query] = spotLink(50.8785, 4.7).split("?");
    expect(read(query)).toEqual([50.8785, 4.7]);
  });

  it("doesn't give away exactly where someone stood", () => {
    expect(spotLink(50.87944193809119, 4.7008609771728525)).toBe("/student?spot=50.8794,4.7009");
  });

  it("ignores an address without a usable spot", () => {
    for (const query of ["", "spot=", "spot=50.8", "spot=50.8,", "spot=a,b", "spot=50.8785,4.7,3", "spot=51.2,4.4"]) {
      expect(read(query)).toBeNull();
    }
  });
});
