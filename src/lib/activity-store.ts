import {
  createActivitiesBulk,
  todayActivitiesQueryKey,
  type Activity,
  type ActivityInput,
  type ActivityMetode,
  type ActivityUpdateInput,
} from "@/lib/fetch";
import { queryClient } from "@/lib/query-client";

export interface PendingActivity extends Activity {
  client_id: string;
}

export interface ActivityLocalState {
  pending: ReadonlyArray<PendingActivity>;
  isSyncing: boolean;
  syncError: string | null;
}

const STORAGE_KEY = "steam_wash_pending_activities";
const STORE_EVENT = "steam-wash:activity-store-change";
const EMPTY_STATE: ActivityLocalState = {
  pending: [],
  isSyncing: false,
  syncError: null,
};

const isMetode = (value: unknown): value is ActivityMetode =>
  value === "cash" || value === "qris";

const parsePending = (raw: string | null): PendingActivity[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item): PendingActivity[] => {
      if (typeof item !== "object" || item === null) return [];
      const row = item as Record<string, unknown>;
      if (
        typeof row.id !== "number" ||
        row.id >= 0 ||
        typeof row.client_id !== "string" ||
        typeof row.date !== "string" ||
        typeof row.worker !== "string" ||
        (row.vehicle !== null && typeof row.vehicle !== "string") ||
        typeof row.price !== "number" ||
        !isMetode(row.method) ||
        typeof row.created_at !== "string"
      ) {
        return [];
      }
      return [item as PendingActivity];
    });
  } catch {
    return [];
  }
};

const readPending = (): PendingActivity[] => {
  if (typeof window === "undefined") return [];
  try {
    return parsePending(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
};

let state: ActivityLocalState = {
  pending: readPending(),
  isSyncing: false,
  syncError: null,
};

const notify = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
};

const savePending = (pending: ReadonlyArray<PendingActivity>) => {
  state = { ...state, pending };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Keep the in-memory queue if storage is unavailable.
  }
  notify();
};

const todayInJakarta = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  );

const toBulkInput = (row: PendingActivity) => ({
  client_id: row.client_id,
  tanggal: row.date,
  nama: row.worker,
  motor: row.vehicle,
  harga: row.price,
  metode: row.method,
});

let activeSync: Promise<void> | null = null;
let retryTimer: number | null = null;
let isListening = false;

const clearRetry = () => {
  if (retryTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(retryTimer);
    retryTimer = null;
  }
};

const retryLater = () => {
  if (!isListening) return;
  clearRetry();
  retryTimer = window.setTimeout(() => {
    retryTimer = null;
    syncPending();
  }, 15000);
};

const runSync = async () => {
  const pending = state.pending;
  if (pending.length === 0) return;

  state = { ...state, isSyncing: true, syncError: null };
  notify();

  try {
    const rows = await createActivitiesBulk(pending.map(toBulkInput));
    const syncedIds = new Set(
      rows
        .map((row) => row.client_id)
        .filter((id): id is string => typeof id === "string"),
    );
    const remaining = state.pending.filter(
      (row) => !syncedIds.has(row.client_id),
    );

    savePending(remaining);
    state = { ...state, isSyncing: false, syncError: null };
    notify();

    const today = todayInJakarta();
    const createdToday = rows.filter((row) => row.date === today);
    if (createdToday.length > 0) {
      queryClient.setQueryData<Activity[]>(
        todayActivitiesQueryKey,
        (current) => {
          const existing = current ?? [];
          const ids = new Set(existing.map((row) => row.id));
          return [
            ...createdToday.filter((row) => !ids.has(row.id)),
            ...existing,
          ];
        },
      );
      void queryClient.invalidateQueries({
        queryKey: todayActivitiesQueryKey,
      });
    }

    if (remaining.length > 0) {
      retryLater();
    }
  } catch (error) {
    state = {
      ...state,
      isSyncing: false,
      syncError:
        error instanceof Error
          ? error.message
          : "Gagal menyinkronkan aktivitas.",
    };
    notify();
    retryLater();
  }
};

const syncPending = () => {
  if (activeSync) return;
  if (typeof window === "undefined" || !navigator.onLine) return;
  if (state.pending.length === 0) return;

  clearRetry();
  activeSync = runSync().finally(() => {
    activeSync = null;
  });
};

export const startActivitySync = () => {
  if (typeof window === "undefined") return () => {};
  isListening = true;

  const onOnline = () => syncPending();
  const onVisibility = () => {
    if (!document.hidden) syncPending();
  };

  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onVisibility);
  syncPending();

  return () => {
    isListening = false;
    clearRetry();
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onVisibility);
  };
};

export const subscribeActivityStore = (onStoreChange: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STORE_EVENT, onStoreChange);
  return () => window.removeEventListener(STORE_EVENT, onStoreChange);
};

export const getActivityStoreState = () => state;
export const getServerActivityStoreState = () => EMPTY_STATE;

export const createLocalActivity = (input: ActivityInput): PendingActivity => {
  const nextId = Math.min(0, ...state.pending.map((row) => row.id)) - 1;
  const row: PendingActivity = {
    id: nextId,
    client_id: crypto.randomUUID(),
    date: input.tanggal,
    worker: input.nama.trim(),
    vehicle: input.motor?.trim() || null,
    price: input.harga,
    method: input.metode,
    created_at: new Date().toISOString(),
  };

  savePending([row, ...state.pending]);
  syncPending();
  return row;
};

export const updateLocalActivity = (
  id: number,
  input: ActivityUpdateInput,
): void => {
  const pending = state.pending.map((row) => {
    if (row.id !== id) return row;
    return {
      ...row,
      date: input.tanggal ?? row.date,
      worker: input.nama ?? row.worker,
      vehicle:
        input.motor !== undefined ? input.motor?.trim() || null : row.vehicle,
      price: input.harga ?? row.price,
      method: input.metode ?? row.method,
    };
  });
  savePending(pending);
  syncPending();
};

export const deleteLocalActivity = (id: number): void => {
  savePending(state.pending.filter((row) => row.id !== id));
};

export const mergeTodayActivities = (
  serverRows: ReadonlyArray<Activity>,
  pending: ReadonlyArray<PendingActivity>,
): Activity[] => {
  const today = todayInJakarta();
  const local = pending
    .filter((row) => row.date === today)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return [...local, ...serverRows];
};

export const getPendingActivityIds = (
  pending: ReadonlyArray<PendingActivity>,
) => new Set(pending.map((row) => row.id));
