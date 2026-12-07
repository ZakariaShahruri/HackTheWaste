import { createContext, useContext, type ReactNode } from "react";

export interface ToastOptions {
  tone: "success" | "error";
  title: string;
  body?: ReactNode;
}

export type ShowToast = (toast: ToastOptions) => void;

export const ToastContext = createContext<ShowToast | null>(null);

/** Confirms the outcome of an action without moving the page, e.g. a redeemed reward. */
export function useToast(): ShowToast {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast must be used inside <ToastProvider>");
  return show;
}
