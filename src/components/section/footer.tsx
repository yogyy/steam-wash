import { BrandMark } from "@/components/brand";
import { ModeToggle } from "@/components/mode-toggle";
import { ColorThemeToggle } from "@/components/color-theme-toggle";

export function Footer() {
  return (
    <footer className="border-t border-border px-5 py-5">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <BrandMark className="shrink-0" label="Kembali ke atas" />
          <div
            className="flex shrink-0 items-center gap-2"
            role="group"
            aria-label="Pengaturan tampilan"
          >
            <ColorThemeToggle />
            <ModeToggle />
          </div>
        </div>
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="m-0 text-xs text-muted-foreground">
            Rawat kendaraan, nikmati perjalanannya.
          </p>
          <span className="text-xs text-muted-foreground">
            © 2026 Binar-Binar · Sukamantri
          </span>
        </div>
      </div>
    </footer>
  );
}
