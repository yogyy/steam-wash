import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";

import { BrandMark } from "@/components/brand";
import { ActivityFormDialog } from "@/components/internal/activity-form-dialog";
import { ActivityTable } from "@/components/internal/activity-table";
import { LogoutButton } from "@/components/internal/logout-button";
import { Badge } from "@/components/ui/badge";
import { Footer } from "@/components/section/footer";

export const Route = createFileRoute("/internal/_authed/activity")({
  component: RouteComponent,
});

function RouteComponent() {
  const [logoutError, setLogoutError] = useState<string | null>(null);

  return (
    <main className="flex min-h-svh flex-col bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-10 sm:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <BrandMark href="/" label="Binar-Binar, beranda" />
          <div className="flex items-center gap-2">
            <Badge variant="outline">Internal</Badge>
            <LogoutButton onError={setLogoutError} />
          </div>
        </div>

        {logoutError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{logoutError}</p>
          </div>
        )}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
              Catat aktivitas cuci
            </h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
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
