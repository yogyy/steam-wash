import { useCallback, useSyncExternalStore } from "react";
import {
  getActivitySettings,
  getServerActivitySettings,
  saveActivitySettings,
  subscribeActivitySettings,
  type ActivitySettings,
} from "@/lib/activity-settings";

type StringListKey = keyof Pick<ActivitySettings, "workers" | "vehicles">;

const appendLabel = (key: StringListKey, name: string) => {
  const current = getActivitySettings();
  saveActivitySettings({
    ...current,
    [key]: [...current[key], name],
  });
};

const removeLabel = (key: StringListKey, name: string) => {
  const current = getActivitySettings();
  const target = name.trim().toLocaleLowerCase("id");
  saveActivitySettings({
    ...current,
    [key]: current[key].filter(
      (item) => item.toLocaleLowerCase("id") !== target,
    ),
  });
};

export function useActivitySettings() {
  const settings = useSyncExternalStore(
    subscribeActivitySettings,
    getActivitySettings,
    getServerActivitySettings,
  );

  const addPrice = useCallback((price: number) => {
    const current = getActivitySettings();
    saveActivitySettings({
      ...current,
      prices: [...current.prices, price],
    });
  }, []);

  const removePrice = useCallback((price: number) => {
    const current = getActivitySettings();
    saveActivitySettings({
      ...current,
      prices: current.prices.filter((item) => item !== price),
    });
  }, []);

  const addWorker = useCallback((name: string) => {
    appendLabel("workers", name);
  }, []);

  const removeWorker = useCallback((name: string) => {
    removeLabel("workers", name);
  }, []);

  const addVehicle = useCallback((name: string) => {
    appendLabel("vehicles", name);
  }, []);

  const removeVehicle = useCallback((name: string) => {
    removeLabel("vehicles", name);
  }, []);

  return {
    prices: settings.prices,
    workers: settings.workers,
    vehicles: settings.vehicles,
    addPrice,
    removePrice,
    addWorker,
    removeWorker,
    addVehicle,
    removeVehicle,
  };
}
