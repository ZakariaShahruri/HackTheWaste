import { useCallback, useState, type ReactNode } from "react";
import { Toast } from "../components/Toast";
import { ToastContext, type ToastOptions } from "./toast";

interface Entry extends ToastOptions {
  id: number;
}

// Older toasts make way rather than stacking up the screen.
const MAX_VISIBLE = 3;

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Entry[]>([]);

  const show = useCallback((toast: ToastOptions) => {
    setToasts((list) => [...list, { ...toast, id: nextId++ }].slice(-MAX_VISIBLE));
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const render = (tone: ToastOptions["tone"]) =>
    toasts
      .filter((t) => t.tone === tone)
      .map((toast) => <Toast key={toast.id} {...toast} onDismiss={dismiss} />);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Live regions have to exist before their content arrives, or screen readers miss it. */}
      <div className="toast-region">
        <div role="status">{render("success")}</div>
        <div role="alert">{render("error")}</div>
      </div>
    </ToastContext.Provider>
  );
}
