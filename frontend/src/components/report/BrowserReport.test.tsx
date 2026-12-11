import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../api/http";
import type { AuthUser, DemoReportResult } from "../../api/types";
import { BrowserReport } from "./BrowserReport";

const { api, auth } = vi.hoisted(() => ({
  api: {
    faculties: vi.fn(),
    submitDemoReport: vi.fn(),
    me: vi.fn(),
  },
  auth: { user: null as AuthUser | null, setPoints: vi.fn() },
}));

vi.mock("../../api/client", () => ({ api }));
vi.mock("../../context/auth", () => ({ useAuth: () => auth }));
vi.mock("../../lib/photos", () => ({ shrinkPhoto: (file: Blob) => Promise.resolve(file) }));
// The real picker is a Leaflet map; a tap on Oude Markt is all this flow needs.
vi.mock("./LocationPicker", () => ({
  LocationPicker: ({ onChange }: { onChange: (spot: [number, number]) => void }) => (
    <button type="button" onClick={() => onChange([50.8785, 4.7])}>
      Pick Oude Markt
    </button>
  ),
}));

const verdict: DemoReportResult = {
  reportId: 9,
  hotspotId: 3,
  photoUrl: "/api/photos/abc",
  aiAvailable: true,
  score: 28,
  label: "Critical",
  description: "Cans and cups around the benches.",
  tags: ["cans", "cups"],
};

const photo = new File(["jpeg"], "litter.jpg", { type: "image/jpeg" });

function renderForm() {
  return render(
    <MemoryRouter>
      <BrowserReport />
    </MemoryRouter>,
  );
}

const next = () => userEvent.click(screen.getByRole("button", { name: "Continue" }));

/** Up to the last step, where the report can be sent. */
async function fillIn() {
  await userEvent.click(screen.getByRole("button", { name: "Pick Oude Markt" }));
  await next();
  await userEvent.upload(screen.getByLabelText("Add a photo"), photo);
  await next();
}

const send = () => userEvent.click(screen.getByRole("button", { name: "Send report" }));

describe("BrowserReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    auth.user = null;
    api.faculties.mockResolvedValue([
      { id: 1, name: "Ekonomika", shortCode: "EKO", color: "#10b981", emoji: "📊", members: 0, points: 0 },
    ]);
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("asks for one thing at a time, and only goes on once it has it", async () => {
    renderForm();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Pick Oude Markt" }));
    await next();

    expect(screen.getByRole("heading", { name: "What does it look like?" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Pick Oude Markt" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    await userEvent.upload(screen.getByLabelText("Add a photo"), photo);
    expect(screen.getByRole("img", { name: "The photo you picked" })).toHaveAttribute("src", "blob:preview");
    await next();

    expect(screen.getByRole("button", { name: "Send report" })).toBeEnabled();
    expect(api.submitDemoReport).not.toHaveBeenCalled();
  });

  it("keeps the answers when you go back", async () => {
    renderForm();
    await fillIn();
    await userEvent.click(screen.getByRole("button", { name: "Place, done" }));
    await next();
    expect(screen.getByRole("img", { name: "The photo you picked" })).toBeInTheDocument();
  });

  it("sends the report for the chosen clan and shows the verdict", async () => {
    api.submitDemoReport.mockResolvedValue(verdict);
    renderForm();
    await fillIn();
    await userEvent.click(await screen.findByRole("button", { name: "EKO" }));
    expect(screen.getByText("The points go to Ekonomika.")).toBeInTheDocument();
    await send();

    expect(api.submitDemoReport).toHaveBeenCalledWith({ photo, lat: 50.8785, lng: 4.7, clan: "EKO" });
    expect(await screen.findByRole("img", { name: "Cleanliness score 28 out of 100: Critical" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Report filed" })).toHaveFocus();
    expect(screen.getByText("Cans and cups around the benches.")).toBeInTheDocument();
    expect(screen.getByText("It scored points for Ekonomika.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See it on the map" })).toHaveAttribute("href", "/student?spot=50.8785,4.7");
  });

  it("says when the AI was offline instead of showing its placeholder score", async () => {
    api.submitDemoReport.mockResolvedValue({ ...verdict, aiAvailable: false, score: 50, label: "AI offline, demo score" });
    renderForm();
    await fillIn();
    await send();

    expect(await screen.findByText(/couldn't be reached/)).toBeInTheDocument();
    expect(screen.queryByText("50")).not.toBeInTheDocument();
  });

  it("tells a logged-in reporter what they earned, and where to spend it", async () => {
    auth.user = { id: 4, email: "a@kuleuven.be", role: "USER", points: 10, token: "t", facultyShortCode: "EKO" };
    api.submitDemoReport.mockResolvedValue(verdict);
    api.me.mockResolvedValue({ ...auth.user, points: 46 });
    renderForm();
    await fillIn();
    await send();

    expect(await screen.findByText("+36 pts for you")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Spend points" })).toHaveAttribute("href", "/market");
    expect(auth.setPoints).toHaveBeenCalledWith(46);
  });

  it("doesn't offer to leave out the clan of an account, which is credited anyway", async () => {
    auth.user = { id: 4, email: "a@kuleuven.be", role: "USER", points: 10, token: "t", facultyShortCode: "EKO" };
    renderForm();
    await fillIn();
    expect(screen.queryByRole("button", { name: "No clan" })).not.toBeInTheDocument();

    await userEvent.click(await screen.findByRole("button", { name: "EKO" }));
    expect(screen.getByText("The points go to Ekonomika.")).toBeInTheDocument();
  });

  it("says how long to wait when the hourly limit is reached", async () => {
    api.submitDemoReport.mockRejectedValue(new ApiError(429, "Too many requests", 600));
    renderForm();
    await fillIn();
    await send();

    expect(await screen.findByRole("alert")).toHaveTextContent("Try again in 10 minutes.");
    expect(screen.getByRole("button", { name: "Send report" })).toBeEnabled();
  });
});
