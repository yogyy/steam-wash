import { createFileRoute } from "@tanstack/react-router";

import { ActivityFormDialog } from "@/components/internal/activity-form-dialog";
import { ActivityTable } from "@/components/internal/activity-table";
import { Footer } from "@/components/section/footer";
import { usePageMeta } from "@/hooks/use-page-meta";

export const Route = createFileRoute("/internal/_authed/activity")({
  component: RouteComponent,
});

function RouteComponent() {
  usePageMeta({
    title: "Catat Aktivitas | Binar-Binar Steam",
    noIndex: true,
  });

  return (
    <main className="flex flex-1 flex-col max-sm:pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8 sm:py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
              Catat aktivitas cuci
            </h1>
            <p className="mt-2 max-w-md truncate text-sm leading-6 text-muted-foreground">
              Catat siapa yang mencuci, kendaraan apa, harga, dan metode
              pembayarannya. Tanggal dan metode pembayaran tetap tersimpan untuk
              input berikutnya.
            </p>
          </div>
          <ActivityFormDialog />
        </div>

        <ActivityTable />
      </div>

      <Footer />
    </main>
  );
}
