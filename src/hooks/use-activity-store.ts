import { useEffect, useSyncExternalStore } from "react";
import {
  getActivityStoreState,
  getServerActivityStoreState,
  startActivitySync,
  subscribeActivityStore,
} from "@/lib/activity-store";

export function useActivityStore() {
  return useSyncExternalStore(
    subscribeActivityStore,
    getActivityStoreState,
    getServerActivityStoreState,
  );
}

export function useActivitySync() {
  useEffect(() => startActivitySync(), []);
}
