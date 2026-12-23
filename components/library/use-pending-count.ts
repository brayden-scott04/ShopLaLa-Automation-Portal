"use client";

import { useCallback, useEffect, useState } from "react";
import { getLibraryPendingCount } from "@/lib/actions/library";
import { canManageProfiles, type Role } from "@/lib/roles";
import { useVisiblePolling } from "@/lib/use-visible-polling";

/** Pending Central Library requests, for the sidebar badge. Only leaders and admins poll. */
export function useLibraryPendingCount(role: Role): number {
  const enabled = canManageProfiles(role);
  const [count, setCount] = useState(0);
  const load = useCallback(() => {
    getLibraryPendingCount().then(setCount).catch(() => {});
  }, []);
  useEffect(() => {
    if (enabled) load();
  }, [enabled, load]);
  useVisiblePolling(load, 60_000, enabled);
  return enabled ? count : 0;
}
