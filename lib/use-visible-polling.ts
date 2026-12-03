"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `fn` every `ms` while the tab is visible, and again whenever the tab becomes visible.
 * The same visibility-gated pattern as components/notifications/use-notifications.ts, so a page
 * left open picks up changes made elsewhere (new skills, level changes) without a reload.
 * `fn` doesn't run immediately; the caller does its own first load.
 */
export function useVisiblePolling(fn: () => void, ms: number, enabled = true) {
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") latest.current();
    }, ms);
    const onVisible = () => document.visibilityState === "visible" && latest.current();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ms, enabled]);
}

/** How often the Skills dashboards refetch. */
export const SKILLS_POLL_MS = 30_000;
