export interface ActivitySettings {
  /** Daftar harga layanan dalam Rupiah (bilangan bulat positif, unik, urut naik). */
  prices: number[];
  /** Daftar nama petugas yang tersedia di form aktivitas. */
  workers: string[];
  /** Daftar jenis/nama kendaraan yang tersedia di form aktivitas. */
  vehicles: string[];
}

const STORAGE_KEY = "steam_wash_activity_settings";
const SETTINGS_EVENT = "steam-wash:activity-settings-change";
const EMPTY_SETTINGS: ActivitySettings = {
  prices: [],
  workers: [],
  vehicles: [],
};

let cachedRaw: string | null | undefined;
let cachedSettings: ActivitySettings = EMPTY_SETTINGS;

const normalizePrices = (values: ReadonlyArray<unknown>): number[] => {
  const unique = new Set<number>();
  for (const value of values) {
    if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) {
      unique.add(value);
    }
  }
  return [...unique].sort((a, b) => a - b);
};

const normalizeUniqueLabels = (values: ReadonlyArray<unknown>): string[] => {
  const seen = new Set<string>();
  const labels: string[] = [];

  for (const value of values) {
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase("id");
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(trimmed);
  }

  return labels;
};

const parseSettings = (raw: string | null): ActivitySettings => {
  if (!raw) return EMPTY_SETTINGS;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return EMPTY_SETTINGS;

    const record = parsed as Record<string, unknown>;
    const prices = Array.isArray(record.prices)
      ? normalizePrices(record.prices)
      : [];
    const workers = Array.isArray(record.workers)
      ? normalizeUniqueLabels(record.workers)
      : [];
    const vehicles = Array.isArray(record.vehicles)
      ? normalizeUniqueLabels(record.vehicles)
      : [];

    if (prices.length === 0 && workers.length === 0 && vehicles.length === 0) {
      return EMPTY_SETTINGS;
    }

    return { prices, workers, vehicles };
  } catch {
    return EMPTY_SETTINGS;
  }
};

const readRawStorage = (): string | null => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const getActivitySettings = (): ActivitySettings => {
  if (typeof window === "undefined") return EMPTY_SETTINGS;

  const raw = readRawStorage();
  if (raw === cachedRaw) {
    return cachedSettings;
  }

  cachedRaw = raw;
  cachedSettings = parseSettings(raw);
  return cachedSettings;
};

export const getServerActivitySettings = (): ActivitySettings => EMPTY_SETTINGS;

export const saveActivitySettings = (
  next: ActivitySettings,
): ActivitySettings => {
  const normalized: ActivitySettings = {
    prices: normalizePrices(next.prices),
    workers: normalizeUniqueLabels(next.workers),
    vehicles: normalizeUniqueLabels(next.vehicles),
  };

  if (typeof window === "undefined") return normalized;

  const raw = JSON.stringify(normalized);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage quota/privacy errors while still updating the in-memory cache.
  }

  cachedRaw = raw;
  cachedSettings = normalized;
  window.dispatchEvent(new Event(SETTINGS_EVENT));
  return normalized;
};

export const subscribeActivitySettings = (onStoreChange: () => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SETTINGS_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SETTINGS_EVENT, onStoreChange);
  };
};
