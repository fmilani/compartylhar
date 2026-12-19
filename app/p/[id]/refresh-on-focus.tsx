"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useParty } from "./party-context";

const EVERY = 15_000;

/**
 * Picks up what the other guests changed: when the tab comes back into view, and every few seconds
 * while it's visible. Waits while this browser's own changes are saving, so it never fights them.
 */
export function RefreshOnFocus() {
  const router = useRouter();
  const { saving } = useParty();

  useEffect(() => {
    if (saving) return;
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, EVERY);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router, saving]);

  return null;
}
