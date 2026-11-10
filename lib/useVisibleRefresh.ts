"use client";
import { useEffect } from "react";

/** Keep the open course in sync with changes accepted from another account/device. */
export function useVisibleRefresh(refresh: () => void) {
  useEffect(() => {
    const run = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    const timer = window.setInterval(run, 15000);
    return () => {
      window.removeEventListener("focus", run);
      document.removeEventListener("visibilitychange", run);
      window.clearInterval(timer);
    };
  }, [refresh]);
}
