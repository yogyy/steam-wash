import type { Activity } from "@/lib/fetch";
import { formatRupiah } from "@/lib/format";

export function ActivityPaymentSummary({
  rows,
  scopeLabel = "Total hari ini",
}: {
  rows: Activity[];
  scopeLabel?: string;
}) {
  let total = 0;
  let cashTotal = 0;
  let cashCount = 0;
  let qrisTotal = 0;
  let qrisCount = 0;

  for (const row of rows) {
    total += row.price;
    if (row.method === "cash") {
      cashTotal += row.price;
      cashCount += 1;
    } else {
      qrisTotal += row.price;
      qrisCount += 1;
    }
  }

  const cashPercent = total > 0 ? (cashTotal / total) * 100 : 0;

  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {scopeLabel}
          </p>
          <p className="mt-1 font-display text-2xl font-bold tracking-[-0.04em] text-foreground tabular-nums">
            {formatRupiah(total)}
          </p>
        </div>
        <p className="shrink-0 text-xs text-muted-foreground">
          {rows.length} transaksi
        </p>
      </div>

      <div
        aria-hidden="true"
        className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-muted"
      >
        {cashTotal > 0 && (
          <div
            className="h-full bg-chart-2"
            style={{ width: `${cashPercent}%` }}
          />
        )}
        {qrisTotal > 0 && <div className="h-full flex-1 bg-primary" />}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-chart-2"
            />
            <span className="truncate">Cash · {cashCount}</span>
          </dt>
          <dd className="mt-0.5 truncate text-sm font-semibold text-foreground tabular-nums">
            {formatRupiah(cashTotal)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-primary"
            />
            <span className="truncate">QRIS · {qrisCount}</span>
          </dt>
          <dd className="mt-0.5 truncate text-sm font-semibold text-foreground tabular-nums">
            {formatRupiah(qrisTotal)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
