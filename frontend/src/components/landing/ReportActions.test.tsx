import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, it, vi } from "vitest";
import { ReportActions } from "./ReportActions";

const { whatsApp } = vi.hoisted(() => ({ whatsApp: { configured: true } }));
vi.mock("../../lib/whatsapp", () => ({
  WHATSAPP_JOIN_CODE: "",
  isWhatsAppConfigured: () => whatsApp.configured,
  buildWhatsAppLink: () => "https://wa.me/32400000000",
}));

function renderActions(help = false) {
  render(
    <MemoryRouter>
      <ReportActions help={help} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  whatsApp.configured = true;
});

it("leads with WhatsApp and keeps the browser as the quieter option", () => {
  renderActions(true);

  expect(screen.getByRole("link", { name: "Report on WhatsApp" })).toHaveClass("btn-whatsapp");
  expect(screen.getByRole("link", { name: "Try it in your browser" })).toHaveClass("btn-secondary");
  expect(screen.getByRole("img", { name: /qr code/i })).toBeInTheDocument();
});

it("makes the browser the primary action when WhatsApp isn't set up", () => {
  whatsApp.configured = false;
  renderActions(true);

  expect(screen.queryByRole("link", { name: "Report on WhatsApp" })).not.toBeInTheDocument();
  expect(screen.queryByRole("img", { name: /qr code/i })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Try it in your browser" })).toHaveClass("btn-primary");
});
