"use client";

import { useSyncExternalStore } from "react";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeToProgress,
} from "@/lib/localProgress";

/**
 * Subscribes to the localStorage-backed progress store. Returns the
 * default (empty) progress during SSR/initial hydration, then the real
 * value once mounted on the client — no manual effect/setState needed.
 */
export function useLocalProgress() {
  const progress = useSyncExternalStore(subscribeToProgress, getProgressSnapshot, getServerProgressSnapshot);

  return { progress, refresh: () => {} };
}
