import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useQueryState } from "nuqs";
import { ActivityDeleteDialog } from "@/components/internal/activity-delete-dialog";
import { ActivityEditDialog } from "@/components/internal/activity-edit-dialog";
import { ActivityList } from "@/components/internal/activity-list";
import { ActivityPaymentSummary } from "@/components/internal/activity-payment-summary";
import { ActivityPriceBreakdown } from "@/components/internal/activity-price-breakdown";
import {
  ActivityWorkerFilter,
  type WorkerOption,
} from "@/components/internal/activity-worker-filter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { useDeleteActivity } from "@/hooks/use-activity-mutations";
import {
  fetchTodayActivities,
  todayActivitiesQueryKey,
  type Activity,
} from "@/lib/fetch";
import { formatRupiah } from "@/lib/format";

export function ActivityTable() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: todayActivitiesQueryKey,
    queryFn: ({ signal }) => fetchTodayActivities(signal),
    retry: false,
  });
  const deleteMutation = useDeleteActivity();
  const [pendingDelete, setPendingDelete] = useState<Activity | null>(null);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [workerFilter, setWorkerFilter] = useQueryState("petugas");

  const rows = data ?? [];
  const workerCounts = new Map<string, number>();
  for (const row of rows) {
    workerCounts.set(row.worker, (workerCounts.get(row.worker) ?? 0) + 1);
  }
  const workers: WorkerOption[] = [...workerCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const selectedWorker = workers.some((worker) => worker.name === workerFilter)
    ? workerFilter
    : null;
  const visibleRows = selectedWorker
    ? rows.filter((row) => row.worker === selectedWorker)
    : rows;
  const total = visibleRows.reduce((sum, row) => sum + row.price, 0);
  const errorMessage =
    error instanceof Error ? error.message : "Gagal memuat aktivitas hari ini.";
  const deleteErrorMessage =
    deleteMutation.error instanceof Error
      ? deleteMutation.error.message
      : deleteMutation.error
        ? "Gagal menghapus aktivitas."
        : null;

  const openDeleteDialog = (activity: Activity) => {
    deleteMutation.reset();
    setPendingDelete(activity);
  };

  const closeDeleteDialog = () => {
    if (deleteMutation.isPending) return;
    setPendingDelete(null);
    deleteMutation.reset();
  };

  const confirmDelete = () => {
    if (!pendingDelete || deleteMutation.isPending) return;
    deleteMutation.mutate(pendingDelete.id, {
      onSuccess: () => setPendingDelete(null),
    });
  };

  return (
    <section aria-labelledby="aktivitas-hari-ini-title">
      <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="aktivitas-hari-ini-title"
                className="font-display text-xl font-bold tracking-[-0.04em] text-balance"
              >
                Aktivitas hari ini
              </h2>
              <CardDescription aria-live="polite" className="mt-1">
                {isPending
                  ? "Memuat catatan hari ini…"
                  : isError
                    ? "Data hari ini belum bisa dimuat."
                    : `${selectedWorker ? `${selectedWorker} · ` : ""}${visibleRows.length} aktivitas · Total ${formatRupiah(total)}`}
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
          ) : isPending ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground"
            >
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              Memuat aktivitas hari ini…
            </div>
          ) : rows.length === 0 ? (
            <div className="flex items-center justify-center rounded-lg border border-border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
              Belum ada aktivitas yang tercatat hari ini.
            </div>
          ) : (
            <div aria-busy={isFetching} className="flex flex-col gap-4">
              {workers.length > 1 && (
                <ActivityWorkerFilter
                  workers={workers}
                  value={selectedWorker}
                  onChange={(worker) => void setWorkerFilter(worker)}
                />
              )}
              <ActivityPaymentSummary
                rows={visibleRows}
                scopeLabel={
                  selectedWorker ? `Total ${selectedWorker}` : undefined
                }
              />
              <ActivityPriceBreakdown rows={visibleRows} />
              <ActivityList
                rows={visibleRows}
                onEdit={setEditingActivity}
                onDelete={openDeleteDialog}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <ActivityDeleteDialog
        activity={pendingDelete}
        errorMessage={deleteErrorMessage}
        isPending={deleteMutation.isPending}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />

      <ActivityEditDialog
        activity={editingActivity}
        onOpenChange={(open) => {
          if (!open) setEditingActivity(null);
        }}
      />
    </section>
  );
}
