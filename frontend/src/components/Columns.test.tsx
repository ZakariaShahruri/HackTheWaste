import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { TEST_CHART_WIDTH } from "../test/setup";
import { Columns } from "./Columns";

it("deals the items left to right over the columns that fit", () => {
  const items = ["a", "b", "c", "d", "e"].map((item) => <p key={item}>{item}</p>);
  // Two columns and the gap between them fill the width exactly.
  const { container } = render(<Columns items={items} minWidth={(TEST_CHART_WIDTH - 16) / 2} />);
  expect([...container.querySelectorAll(".column")].map((c) => c.textContent)).toEqual(["ace", "bd"]);
});
