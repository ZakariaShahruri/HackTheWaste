import { useState } from "react";
import { useAuth } from "../context/auth";

const STORAGE_KEY = "leuven-go-clan";

function readPicked(): string | undefined {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function writePicked(code: string) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Without storage the pick lasts until the page is left.
  }
}

interface Clan {
  clan?: string;
  /** False while someone whose account has a clan looks at another one. */
  isYours: boolean;
  pick: (code: string) => void;
}

/**
 * The clan to show: the account's own, or the one a visitor picked, which is
 * remembered on this device. Picking never changes the account.
 */
export function useClan(): Clan {
  const account = useAuth().user?.facultyShortCode;
  const [picked, setPicked] = useState(readPicked);
  const [visiting, setVisiting] = useState<string>();

  const pick = (code: string) => {
    if (account) {
      setVisiting(code);
      return;
    }
    writePicked(code);
    setPicked(code);
  };

  const clan = account ? (visiting ?? account) : picked;
  return { clan, isYours: !account || clan === account, pick };
}
