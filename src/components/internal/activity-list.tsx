import { ActivityRowActions } from "@/components/internal/activity-row-actions";
import { Badge } from "@/components/ui/badge";
import type { Activity } from "@/lib/fetch";
import { metodeLabel } from "@/lib/activity";
import { formatRupiah, formatWaktu } from "@/lib/format";

interface ActivityListProps {
  rows: Activity[];
  pendingIds?: ReadonlySet<number>;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

export function ActivityList({
  rows,
  pendingIds,
  onEdit,
  onDelete,
}: ActivityListProps) {
  return (
    <ul
      aria-label="Daftar aktivitas cuci hari ini"
      className="divide-y divide-border overflow-hidden rounded-lg border border-border"
    >
      {rows.map((row) => (
        <li
          key={row.id}
          className="flex items-start gap-2 py-3 pr-1.5 pl-4 [contain-intrinsic-size:auto_60px] [content-visibility:auto] sm:gap-3 sm:px-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate text-sm font-semibold text-foreground">
                {row.worker}
              </p>
              <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                {formatRupiah(row.price)}
              </p>
            </div>
            <div className="mt-1 flex min-w-0 items-center justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {formatWaktu(row.created_at)}
                </span>
                {row.vehicle ? ` · ${row.vehicle}` : ""}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                {pendingIds?.has(row.id) && (
                  <Badge
                    variant="outline"
                    className="shrink-0 text-muted-foreground"
                  >
                    Menunggu
                  </Badge>
                )}
                <Badge
                  variant="outline"
                  className={
                    row.method === "qris"
                      ? "shrink-0 border-primary/25 bg-primary/10 text-primary"
                      : "shrink-0"
                  }
                >
                  {metodeLabel(row.method)}
                </Badge>
              </div>
            </div>
          </div>
          <ActivityRowActions row={row} onEdit={onEdit} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
