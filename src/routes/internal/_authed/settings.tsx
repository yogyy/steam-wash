import { createFileRoute } from "@tanstack/react-router";
import { Bike, Users, Wallet } from "lucide-react";

import {
  OptionListCard,
  type DraftValidationResult,
} from "@/components/internal/option-list-card";
import { RupiahInput } from "@/components/internal/rupiah-input";
import { Footer } from "@/components/section/footer";
import { Input } from "@/components/ui/input";
import { useActivitySettings } from "@/hooks/use-activity-settings";
import { usePageMeta } from "@/hooks/use-page-meta";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/internal/_authed/settings")({
  component: RouteComponent,
});

const validatePriceDraft = (
  draft: string,
  prices: ReadonlyArray<number>,
): DraftValidationResult<number> => {
  const digits = draft.trim();
  if (!digits) {
    return { ok: false, error: "Masukkan nominal harga terlebih dahulu." };
  }

  const amount = Number(digits);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, error: "Harga harus lebih dari Rp0." };
  }

  if (prices.includes(amount)) {
    return { ok: false, error: "Harga tersebut sudah ada di daftar." };
  }

  return { ok: true, value: amount };
};

const createTextDraftValidator =
  ({
    maxLength,
    requiredMessage,
    tooLongMessage,
    duplicateMessage,
  }: {
    maxLength: number;
    requiredMessage: string;
    tooLongMessage: string;
    duplicateMessage: string;
  }) =>
  (
    draft: string,
    items: ReadonlyArray<string>,
  ): DraftValidationResult<string> => {
    const trimmed = draft.trim();
    if (!trimmed) {
      return { ok: false, error: requiredMessage };
    }

    if (trimmed.length > maxLength) {
      return { ok: false, error: tooLongMessage };
    }

    const duplicate = items.some(
      (item) =>
        item.toLocaleLowerCase("id") === trimmed.toLocaleLowerCase("id"),
    );
    if (duplicate) {
      return { ok: false, error: duplicateMessage };
    }

    return { ok: true, value: trimmed };
  };

const validateWorkerDraft = createTextDraftValidator({
  maxLength: 60,
  requiredMessage: "Masukkan nama petugas terlebih dahulu.",
  tooLongMessage: "Nama petugas maksimal 60 karakter.",
  duplicateMessage: "Petugas tersebut sudah ada di daftar.",
});

const validateVehicleDraft = createTextDraftValidator({
  maxLength: 80,
  requiredMessage: "Masukkan nama kendaraan terlebih dahulu.",
  tooLongMessage: "Nama kendaraan maksimal 80 karakter.",
  duplicateMessage: "Kendaraan tersebut sudah ada di daftar.",
});

function RouteComponent() {
  usePageMeta({
    title: "Pengaturan Aktivitas | Binar-Binar Steam",
    noIndex: true,
  });

  const {
    prices,
    workers,
    vehicles,
    addPrice,
    removePrice,
    addWorker,
    removeWorker,
    addVehicle,
    removeVehicle,
  } = useActivitySettings();

  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
            Pengaturan aktivitas
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Atur pilihan harga, daftar petugas, dan daftar kendaraan yang muncul
            saat mencatat aktivitas cuci.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <OptionListCard
            title="Daftar harga"
            description="Tambahkan nominal harga layanan untuk dipilih di form catat aktivitas."
            icon={Wallet}
            inputId="setting-price"
            inputLabel="Nominal harga"
            emptyMessage="Belum ada opsi harga. Tambahkan harga di atas untuk memunculkannya di pilihan."
            listAriaLabel="Daftar pilihan harga"
            getItemKey={(price) => price}
            formatItem={formatRupiah}
            getDeleteLabel={(price) => `Hapus harga ${formatRupiah(price)}`}
            itemClassName="tabular-nums"
            items={prices}
            validateDraft={validatePriceDraft}
            onAdd={addPrice}
            onRemove={removePrice}
            renderInput={(inputProps) => (
              <RupiahInput name={inputProps.id} {...inputProps} />
            )}
          />

          <OptionListCard
            title="Daftar petugas"
            description="Tambahkan nama pekerja atau petugas cuci untuk dipilih di form catat aktivitas."
            icon={Users}
            inputId="setting-worker"
            inputLabel="Nama petugas"
            emptyMessage="Belum ada petugas. Tambahkan nama petugas di atas untuk memunculkannya di pilihan."
            listAriaLabel="Daftar pilihan petugas"
            getItemKey={(worker) => worker}
            formatItem={(worker) => worker}
            getDeleteLabel={(worker) => `Hapus petugas ${worker}`}
            items={workers}
            validateDraft={validateWorkerDraft}
            onAdd={addWorker}
            onRemove={removeWorker}
            renderInput={({ id, value, onValueChange, ...ariaProps }) => (
              <Input
                id={id}
                name={id}
                type="text"
                autoComplete="off"
                placeholder="Contoh: Budi"
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
                className="h-10 bg-background"
                {...ariaProps}
              />
            )}
          />

          <OptionListCard
            title="Daftar kendaraan"
            description="Tambahkan jenis atau model kendaraan untuk dipilih di form catat aktivitas."
            icon={Bike}
            inputId="setting-vehicle"
            inputLabel="Nama kendaraan"
            emptyMessage="Belum ada kendaraan. Tambahkan jenis kendaraan di atas untuk memunculkannya di pilihan."
            listAriaLabel="Daftar pilihan kendaraan"
            getItemKey={(vehicle) => vehicle}
            formatItem={(vehicle) => vehicle}
            getDeleteLabel={(vehicle) => `Hapus kendaraan ${vehicle}`}
            items={vehicles}
            validateDraft={validateVehicleDraft}
            onAdd={addVehicle}
            onRemove={removeVehicle}
            renderInput={({ id, value, onValueChange, ...ariaProps }) => (
              <Input
                id={id}
                name={id}
                type="text"
                autoComplete="off"
                placeholder="Contoh: Motor kecil / Honda Beat"
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
                className="h-10 bg-background"
                {...ariaProps}
              />
            )}
          />
        </div>
      </div>

      <Footer />
    </main>
  );
}
