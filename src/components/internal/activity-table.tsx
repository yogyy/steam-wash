import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import {
  fetchTodayActivities,
  todayActivitiesQueryKey,
  type ActivityMetode,
} from "@/lib/fetch";
import { formatRupiah, formatWaktu } from "@/lib/format";

const metodeLabel = (method: ActivityMetode) =>
  method === "cash" ? "Cash" : "QRIS";

export function ActivityTable() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: todayActivitiesQueryKey,
    queryFn: ({ signal }) => fetchTodayActivities(signal),
    retry: false,
  });

  const rows = data ?? [];
  const total = rows.reduce((sum, row) => sum + row.price, 0);
  const errorMessage =
    error instanceof Error ? error.message : "Gagal memuat aktivitas hari ini.";

  return (
    <section aria-labelledby="aktivitas-hari-ini-title">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="aktivitas-hari-ini-title"
                className="font-display text-xl font-bold tracking-[-0.04em]"
              >
                Aktivitas hari ini
              </h2>
              <CardDescription aria-live="polite" className="mt-1">
                {isPending
                  ? "Memuat catatan hari ini…"
                  : isError
                    ? "Data hari ini belum bisa dimuat."
                    : `${rows.length} aktivitas · Total ${formatRupiah(total)}`}
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isPending || isFetching}
            >
              <RefreshCw
                size={14}
                className={isFetching ? "animate-spin" : undefined}
                aria-hidden="true"
              />
              Muat ulang
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-6 text-center text-sm text-destructive"
            >
              <AlertCircle size={18} aria-hidden="true" />
              <p>{errorMessage}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                Coba lagi
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table
                className="w-full min-w-[34rem] border-collapse text-left text-sm"
                aria-busy={isPending || isFetching}
              >
                <caption className="sr-only">
                  Daftar aktivitas cuci hari ini
                </caption>
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    <th
                      scope="col"
                      className="px-3 py-2 font-semibold whitespace-nowrap"
                    >
                      Dicatat
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Petugas
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Kendaraan
                    </th>
                    <th scope="col" className="px-3 py-2 font-semibold">
                      Metode
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2 text-right font-semibold whitespace-nowrap"
                    >
                      Harga
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isPending ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-8">
                        <p
                          role="status"
                          className="flex items-center justify-center gap-2 text-muted-foreground"
                        >
                          <Loader2
                            size={15}
                            className="animate-spin"
                            aria-hidden="true"
                          />
                          Memuat aktivitas hari ini…
                        </p>
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-8 text-center text-muted-foreground"
                      >
                        Belum ada aktivitas yang tercatat hari ini.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">
                          {formatWaktu(row.created_at)}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-foreground">
                          {row.worker}
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">
                          {row.vehicle || "—"}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge variant="outline">
                            {metodeLabel(row.method)}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold whitespace-nowrap tabular-nums">
                          {formatRupiah(row.price)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
