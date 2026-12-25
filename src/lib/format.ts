const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export const formatRupiah = (value: number) => rupiahFormatter.format(value);

const jakartaClockFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});

/** Format a backend timestamp as WIB clock time, e.g. "14.05 WIB". */
export const formatWaktu = (value: string) => {
  // Timestamps without an explicit zone are treated as UTC (Supabase returns UTC).
  const hasZone = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(value);
  const date = new Date(hasZone ? value : `${value}Z`);
  if (Number.isNaN(date.getTime())) return "—";
  return `${jakartaClockFormatter.format(date)} WIB`;
};
