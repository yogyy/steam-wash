import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { usePageMeta } from "@/hooks/use-page-meta";

export function NotFound({ children }: { children?: ReactNode }) {
  usePageMeta({
    title: "Halaman Tidak Ditemukan | Binar-Binar Steam",
    noIndex: true,
  });

  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-background px-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="font-display text-7xl font-bold tracking-[-0.06em] text-primary sm:text-8xl">
          404
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
          Halaman tidak ditemukan
        </h1>
        <div className="max-w-sm text-sm leading-6 text-muted-foreground">
          {children || (
            <p>
              Maaf, halaman yang kamu cari tidak tersedia atau sudah dipindah.
            </p>
          )}
        </div>
        <Link
          to="/"
          className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
