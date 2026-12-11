import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StreetSegmentDto } from "../../api/types";
import { StudentMap } from "./StudentMap";

const street = (id: number, name: string): StreetSegmentDto => ({
  id, name, lat: 50.878 + id / 1000, lng: 4.7, aiCleanlinessScore: 31, recentReportCount: 7, lastEvaluatedAt: "",
});
const streets = [street(1, "Oude Markt"), street(2, "Naamsestraat")];

describe("StudentMap", () => {
  it("opens the details of a street picked outside the map", () => {
    const { rerender } = render(<StudentMap faculties={[]} segments={streets} hotspots={[]} />);
    expect(screen.queryByText("Naamsestraat")).not.toBeInTheDocument();

    rerender(<StudentMap faculties={[]} segments={streets} hotspots={[]} pickedStreet={{ id: 2 }} />);

    expect(screen.getByText("Naamsestraat")).toBeInTheDocument();
  });

  it("rings the report a link points at", () => {
    const { container } = render(<StudentMap faculties={[]} segments={[]} hotspots={[]} reportedAt={[50.8785, 4.7]} />);
    expect(container.querySelector(".map-ring")).toBeInTheDocument();
  });
});
