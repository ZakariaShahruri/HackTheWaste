import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SUCCESS_TOAST_MS, TOAST_EXIT_MS } from "../components/Toast";
import { useToast, type ToastOptions } from "./toast";
import { ToastProvider } from "./ToastContext";

function Trigger({ toast }: { toast: ToastOptions }) {
  const show = useToast();
  return <button onClick={() => show(toast)}>{toast.title}</button>;
}

function renderWith(...toasts: ToastOptions[]) {
  render(
    <ToastProvider>
      {toasts.map((t) => (
        <Trigger key={t.title} toast={t} />
      ))}
    </ToastProvider>,
  );
}

const redeemed: ToastOptions = { tone: "success", title: "Velo pass is yours", body: "Code LG-1234" };
const failed: ToastOptions = { tone: "error", title: "Couldn't redeem", body: "Sold out" };

describe("toasts", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("announces a success politely and clears it after a while", () => {
    renderWith(redeemed);

    fireEvent.click(screen.getByRole("button", { name: redeemed.title }));
    expect(screen.getByRole("status")).toHaveTextContent("Velo pass is yoursCode LG-1234");

    act(() => vi.advanceTimersByTime(SUCCESS_TOAST_MS));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("keeps a success on screen while the pointer is on it", () => {
    renderWith(redeemed);
    fireEvent.click(screen.getByRole("button", { name: redeemed.title }));

    fireEvent.mouseEnter(screen.getByText(redeemed.title, { selector: ".toast-title" }).closest(".toast")!);
    act(() => vi.advanceTimersByTime(SUCCESS_TOAST_MS * 2));

    expect(screen.getByRole("status")).toHaveTextContent(redeemed.title);
  });

  it("keeps an error until it is dismissed", () => {
    renderWith(failed);
    fireEvent.click(screen.getByRole("button", { name: failed.title }));

    act(() => vi.advanceTimersByTime(SUCCESS_TOAST_MS * 3));
    expect(screen.getByRole("alert")).toHaveTextContent("Sold out");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("fades a dismissed toast out before removing it", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    try {
      renderWith(failed);
      fireEvent.click(screen.getByRole("button", { name: failed.title }));
      fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

      expect(screen.getByRole("alert").firstElementChild).toHaveClass("toast-leaving");

      act(() => vi.advanceTimersByTime(TOAST_EXIT_MS));
      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
