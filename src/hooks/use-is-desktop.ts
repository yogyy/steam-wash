import { useSyncExternalStore } from "react";

const DESKTOP_MEDIA_QUERY = "(min-width: 640px)";

const subscribeToDesktop = (onStoreChange: () => void) => {
  const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
};

const getIsDesktopSnapshot = () =>
  window.matchMedia(DESKTOP_MEDIA_QUERY).matches;

export const useIsDesktop = () =>
  useSyncExternalStore(subscribeToDesktop, getIsDesktopSnapshot, () => true);
