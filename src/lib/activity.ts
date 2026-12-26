import type { ActivityMetode } from "@/lib/fetch";

export const metodeLabel = (method: ActivityMetode) =>
  method === "cash" ? "Cash" : "QRIS";
