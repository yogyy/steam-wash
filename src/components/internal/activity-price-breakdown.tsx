import type { Activity, ActivityMetode } from "@/lib/fetch";
import { metodeLabel } from "@/lib/activity";
import { formatRupiah } from "@/lib/format";
import { cn } from "cn";

function TallyMarks({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  const groups = Math.floor(count / 5);
  const remainder = count % 5;

  return (
    <div
      aria-hidden="true"
      className={cn("flex flex-wrap items-center gap-x-2 gap-y-1.5", className)}
    >
      {Array.from({ length: groups }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 46 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="h-6 w-auto shrink-0"
        >
          <path d="M7 4 L5.5 24" />
          <path d="M16 3 L14 25" />
          <path d="M25 4 L25 24" />
          <path d="M34 3.5 L35.5 24.5" />
          <path d="M2 7 L43 24" />
        </svg>
      ))}
      {remainder > 0 && (
        <svg
          viewBox={`0 0 ${remainder * 9 + 4} 28`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="h-6 w-auto shrink-0"
        >
          {Array.from({ length: remainder }, (_, index) => {
            const x = 5 + index * 9;
            return (
              <path
                key={index}
                d={
                  index % 2 === 0
                    ? `M${x} 4 L${x - 1} 24`
                    : `M${x} 3.5 L${x + 0.5} 24.5`
                }
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}

function MethodTally({
  method,
  count,
}: {
  method: ActivityMetode;
  count: number;
}) {
  const isQris = method === "qris";

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={cn(
          "w-8 shrink-0 text-[11px] font-semibold tracking-wide uppercase",
          isQris ? "text-primary" : "text-muted-foreground",
        )}
      >
        {metodeLabel(method)}
      </span>
      <div className="min-w-0 flex-1">
        <TallyMarks
          count={count}
          className={isQris ? "text-primary" : "text-foreground"}
        />
      </div>
      <span
        className={cn(
          "shrink-0 text-xs font-medium tabular-nums",
          isQris ? "text-primary" : "text-muted-foreground",
        )}
      >
        {count}×
      </span>
    </div>
  );
}

export function ActivityPriceBreakdown({ rows }: { rows: Activity[] }) {
  const countsByPrice = new Map<number, { cash: number; qris: number }>();
  for (const row of rows) {
    const counts = countsByPrice.get(row.price) ?? { cash: 0, qris: 0 };
    counts[row.method] += 1;
    countsByPrice.set(row.price, counts);
  }
  const categories = [...countsByPrice.entries()]
    .map(([price, counts]) => ({
      price,
      ...counts,
      total: counts.cash + counts.qris,
    }))
    .sort((a, b) => a.price - b.price);

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">
          Rekap per harga
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {categories.length} harga
        </span>
      </div>
      <ul className="mt-2 divide-y divide-border">
        {categories.map((category) => (
          <li
            key={category.price}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="w-[5.5rem] shrink-0 pt-0.5 sm:w-28">
              <p className="truncate text-sm font-semibold text-foreground tabular-nums">
                {formatRupiah(category.price)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                {category.total}×
              </p>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {category.cash > 0 && (
                <MethodTally method="cash" count={category.cash} />
              )}
              {category.qris > 0 && (
                <MethodTally method="qris" count={category.qris} />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
