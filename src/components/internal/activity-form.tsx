import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Loader2,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActivitySettings } from "@/hooks/use-activity-settings";
import {
  createActivity,
  todayActivitiesQueryKey,
  type Activity,
  type ActivityInput,
  type ActivityMetode,
} from "@/lib/fetch";
import { firstFormError, shouldShowFieldError } from "@/lib/form";
import { formatRupiah } from "@/lib/format";
import { useUpdateActivity } from "@/hooks/use-activity-mutations";
import { cn } from "cn";
interface CalcFormValues {
  tanggal: string;
  petugas: {
    nama: string;
  };
  kendaraan: {
    motor: string;
  };
  pembayaran: {
    harga: string;
    metode: ActivityMetode;
  };
}

const metodeOptions: ReadonlyArray<{
  value: ActivityMetode;
  label: string;
  icon: typeof Banknote;
}> = [
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "qris", label: "QRIS", icon: QrCode },
];

const getTodayInJakarta = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  );

const validateTanggal = ({ value }: { value: string }) => {
  if (!value) return "Tanggal wajib dipilih.";
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return "Tanggal tidak valid.";
  }
  return undefined;
};

const validatePetugas = ({ value }: { value: string }) =>
  value.trim() ? undefined : "Nama petugas wajib dipilih.";

const validateMotor = ({ value }: { value: string }) =>
  value.trim().length > 80
    ? "Keterangan kendaraan maksimal 80 karakter."
    : undefined;

const validateHarga = ({ value }: { value: string }) => {
  const digits = value.trim();
  if (!digits) return "Harga wajib dipilih.";
  if (!/^\d+$/.test(digits)) {
    return "Harga hanya boleh berisi angka.";
  }
  if (!Number.isSafeInteger(Number(digits))) return "Harga terlalu besar.";
  return undefined;
};

const formFields = [
  { name: "tanggal", id: "tanggal" },
  { name: "petugas.nama", id: "petugas" },
  { name: "kendaraan.motor", id: "kendaraan" },
  { name: "pembayaran.harga", id: "harga" },
] as const;

const mergeStringOption = (
  options: ReadonlyArray<string>,
  existingValue?: string | null,
) => {
  const trimmed = existingValue?.trim();
  if (!trimmed) return options;
  const exists = options.some(
    (option) =>
      option.toLocaleLowerCase("id") === trimmed.toLocaleLowerCase("id"),
  );
  return exists ? options : [trimmed, ...options];
};

interface ActivityFormProps {
  activity?: Activity;
  onSaved?: () => void;
  onOpenSettings?: () => void;
}

export function ActivityForm({
  activity,
  onSaved,
  onOpenSettings,
}: ActivityFormProps) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateActivity();
  const { prices, workers, vehicles } = useActivitySettings();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<Activity | null>(null);
  const isEditing = activity !== undefined;

  const workerOptions = useMemo(
    () => mergeStringOption(workers, activity?.worker),
    [activity?.worker, workers],
  );

  const vehicleOptions = useMemo(
    () => mergeStringOption(vehicles, activity?.vehicle),
    [activity?.vehicle, vehicles],
  );

  const priceOptions = useMemo(() => {
    const existingPrice = activity?.price;
    if (
      typeof existingPrice !== "number" ||
      !Number.isSafeInteger(existingPrice) ||
      existingPrice <= 0 ||
      prices.includes(existingPrice)
    ) {
      return prices;
    }
    return [...prices, existingPrice].sort((a, b) => a - b);
  }, [activity?.price, prices]);

  const workerSelectItems = useMemo(
    () => [
      {
        label:
          workerOptions.length === 0
            ? "Belum ada petugas di pengaturan"
            : "Pilih petugas",
        value: null as string | null,
      },
      ...workerOptions.map((worker) => ({
        label: worker,
        value: worker,
      })),
    ],
    [workerOptions],
  );

  const vehicleSelectItems = useMemo(
    () => [
      {
        label:
          vehicleOptions.length === 0
            ? "Belum ada kendaraan di pengaturan"
            : "Pilih kendaraan (opsional)",
        value: null as string | null,
      },
      ...vehicleOptions.map((vehicle) => ({
        label: vehicle,
        value: vehicle,
      })),
    ],
    [vehicleOptions],
  );

  const priceSelectItems = useMemo(
    () => [
      {
        label:
          priceOptions.length === 0
            ? "Belum ada opsi harga di pengaturan"
            : "Pilih harga",
        value: null as string | null,
      },
      ...priceOptions.map((price) => ({
        label: formatRupiah(price),
        value: String(price),
      })),
    ],
    [priceOptions],
  );

  const form = useForm({
    defaultValues: (activity
      ? {
          tanggal: activity.date,
          petugas: { nama: activity.worker },
          kendaraan: { motor: activity.vehicle ?? "" },
          pembayaran: {
            harga: String(activity.price),
            metode: activity.method,
          },
        }
      : {
          tanggal: getTodayInJakarta(),
          petugas: { nama: "" },
          kendaraan: { motor: "" },
          pembayaran: { harga: "", metode: "cash" as ActivityMetode },
        }) satisfies CalcFormValues,
    onSubmitInvalid: ({ formApi }) => {
      const firstInvalid = formFields.find(
        ({ name }) => (formApi.getFieldMeta(name)?.errors.length ?? 0) > 0,
      );
      if (firstInvalid) {
        document.getElementById(firstInvalid.id)?.focus();
      }
    },
    onSubmit: async ({ value }) => {
      const input: ActivityInput = {
        tanggal: value.tanggal,
        nama: value.petugas.nama.trim(),
        motor: value.kendaraan.motor.trim() || null,
        harga: Number(value.pembayaran.harga),
        metode: value.pembayaran.metode,
      };

      if (activity) {
        await updateMutation.mutateAsync({ id: activity.id, input });
        onSaved?.();
        return;
      }

      const row = await createActivity(input);

      setCreated(row);
      void queryClient.invalidateQueries({
        queryKey: todayActivitiesQueryKey,
      });
      // Keep the date and payment method for the next entry, like a ledger.
      form.reset({
        tanggal: value.tanggal,
        petugas: { nama: "" },
        kendaraan: { motor: "" },
        pembayaran: { harga: "", metode: value.pembayaran.metode },
      });
    },
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setSubmitError(null);
        setCreated(null);
        form.handleSubmit().catch((error: unknown) => {
          setSubmitError(
            error instanceof Error
              ? error.message
              : isEditing
                ? "Terjadi kesalahan saat memperbarui transaksi."
                : "Terjadi kesalahan saat menyimpan transaksi.",
          );
        });
      }}
      className="flex flex-col gap-5"
    >
      <form.Field
        name="tanggal"
        validators={{
          onChange: validateTanggal,
          onBlur: validateTanggal,
        }}
      >
        {(field) => {
          const error = shouldShowFieldError(
            field.state.meta.isBlurred,
            field.form.state.submissionAttempts,
          )
            ? firstFormError(field.state.meta.errors)
            : undefined;

          return (
            <div className="grid gap-2">
              <label
                htmlFor="tanggal"
                className="text-sm font-semibold text-foreground"
              >
                Tanggal
              </label>
              <Input
                id="tanggal"
                name={field.name}
                type="date"
                required
                value={field.state.value}
                onChange={(event) => {
                  field.handleChange(event.target.value);
                  setSubmitError(null);
                }}
                onBlur={field.handleBlur}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "tanggal-error" : undefined}
                className="h-10 bg-background"
              />
              {error && (
                <p
                  id="tanggal-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field
        name="petugas.nama"
        validators={{
          onChange: validatePetugas,
          onBlur: validatePetugas,
        }}
      >
        {(field) => {
          const error = shouldShowFieldError(
            field.state.meta.isBlurred,
            field.form.state.submissionAttempts,
          )
            ? firstFormError(field.state.meta.errors)
            : undefined;

          return (
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="petugas"
                  className="text-sm font-semibold text-foreground"
                >
                  Nama petugas
                </label>
                <Link
                  to="/internal/settings"
                  onClick={onOpenSettings}
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Atur petugas
                </Link>
              </div>
              <Select
                name={field.name}
                items={workerSelectItems}
                value={field.state.value || null}
                disabled={workerOptions.length === 0}
                onOpenChange={(open) => {
                  if (!open) field.handleBlur();
                }}
                onValueChange={(value) => {
                  field.handleChange(value ?? "");
                  setSubmitError(null);
                }}
              >
                <SelectTrigger
                  id="petugas"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "petugas-error" : undefined}
                  className="w-full bg-background data-[size=default]:h-10"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {workerOptions.map((worker) => (
                      <SelectItem key={worker} value={worker}>
                        {worker}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {workerOptions.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Tambahkan nama petugas terlebih dahulu di{" "}
                  <Link
                    to="/internal/settings"
                    onClick={onOpenSettings}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Pengaturan
                  </Link>
                  .
                </p>
              )}
              {error && (
                <p
                  id="petugas-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field
        name="kendaraan.motor"
        validators={{
          onChange: validateMotor,
          onBlur: validateMotor,
        }}
      >
        {(field) => {
          const error = shouldShowFieldError(
            field.state.meta.isBlurred,
            field.form.state.submissionAttempts,
          )
            ? firstFormError(field.state.meta.errors)
            : undefined;

          return (
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <label
                    htmlFor="kendaraan"
                    className="text-sm font-semibold text-foreground"
                  >
                    Kendaraan
                  </label>
                  <span className="text-xs text-muted-foreground">
                    Opsional
                  </span>
                </div>
                <Link
                  to="/internal/settings"
                  onClick={onOpenSettings}
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Atur kendaraan
                </Link>
              </div>
              <Select
                name={field.name}
                items={vehicleSelectItems}
                value={field.state.value || null}
                disabled={vehicleOptions.length === 0}
                onOpenChange={(open) => {
                  if (!open) field.handleBlur();
                }}
                onValueChange={(value) => {
                  field.handleChange(value ?? "");
                  setSubmitError(null);
                }}
              >
                <SelectTrigger
                  id="kendaraan"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "kendaraan-error" : undefined}
                  className="w-full bg-background data-[size=default]:h-10"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    <SelectItem value={null} className="text-muted-foreground">
                      Tidak dipilih (opsional)
                    </SelectItem>
                    <SelectSeparator />
                    {vehicleOptions.map((vehicle) => (
                      <SelectItem key={vehicle} value={vehicle}>
                        {vehicle}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {vehicleOptions.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Tambahkan jenis kendaraan di{" "}
                  <Link
                    to="/internal/settings"
                    onClick={onOpenSettings}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Pengaturan
                  </Link>{" "}
                  jika ingin memilih kendaraan.
                </p>
              )}
              {error && (
                <p
                  id="kendaraan-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field
        name="pembayaran.harga"
        validators={{
          onChange: validateHarga,
          onBlur: validateHarga,
        }}
      >
        {(field) => {
          const error = shouldShowFieldError(
            field.state.meta.isBlurred,
            field.form.state.submissionAttempts,
          )
            ? firstFormError(field.state.meta.errors)
            : undefined;

          return (
            <div className="grid gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="harga"
                  className="text-sm font-semibold text-foreground"
                >
                  Harga
                </label>
                <Link
                  to="/internal/settings"
                  onClick={onOpenSettings}
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Atur harga
                </Link>
              </div>
              <Select
                name={field.name}
                items={priceSelectItems}
                value={field.state.value || null}
                disabled={priceOptions.length === 0}
                onOpenChange={(open) => {
                  if (!open) field.handleBlur();
                }}
                onValueChange={(value) => {
                  field.handleChange(value ?? "");
                  setSubmitError(null);
                }}
              >
                <SelectTrigger
                  id="harga"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "harga-error" : undefined}
                  className="w-full bg-background font-semibold tabular-nums data-[size=default]:h-10"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {priceOptions.map((price) => (
                      <SelectItem
                        key={price}
                        value={String(price)}
                        className="font-semibold tabular-nums"
                      >
                        {formatRupiah(price)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {priceOptions.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Tambahkan daftar harga terlebih dahulu di{" "}
                  <Link
                    to="/internal/settings"
                    onClick={onOpenSettings}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Pengaturan
                  </Link>
                  .
                </p>
              )}
              {error && (
                <p
                  id="harga-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Field name="pembayaran.metode">
        {(field) => (
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-foreground">
              Metode pembayaran
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {metodeOptions.map((option) => {
                const Icon = option.icon;
                const active = field.state.value === option.value;

                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-background px-3 text-sm font-semibold transition-colors select-none",
                      "has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground",
                      "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={option.value}
                      checked={active}
                      onChange={() => {
                        field.handleChange(option.value);
                        setSubmitError(null);
                      }}
                      onBlur={field.handleBlur}
                      className="sr-only"
                    />
                    <Icon size={16} aria-hidden="true" />
                    {option.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </form.Field>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
        >
          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p>{submitError}</p>
        </div>
      )}

      {created && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2.5 text-sm"
        >
          <CheckCircle2
            size={16}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-semibold">Aktivitas tersimpan</p>
            <p className="mt-0.5 text-muted-foreground">
              Petugas {created.worker}
              {created.vehicle ? ` · ${created.vehicle}` : ""} ·{" "}
              {formatRupiah(created.price)} ·{" "}
              {created.method === "cash" ? "Cash" : "QRIS"}
            </p>
          </div>
        </div>
      )}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="mt-1 h-10 w-full font-semibold"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Menyimpan…
              </>
            ) : isEditing ? (
              "Simpan perubahan"
            ) : (
              "Simpan transaksi"
            )}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
