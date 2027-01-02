interface ResponseTotal {
  id: string;
  total: number;
}

export const honoUrl = import.meta.env.VITE_HONO_URL;

export const fetchTotalCustomer = async (): Promise<ResponseTotal> => {
  const response = await fetch(`${honoUrl}/api/customer/count/total`);
  return await response.json();
};

export type ActivityMetode = "cash" | "qris";

export interface ActivityInput {
  tanggal: string;
  /** Nama petugas yang mencuci (disimpan backend pada kolom worker). */
  nama: string;
  /** Keterangan kendaraan yang dicuci. */
  motor?: string | null;
  harga: number;
  metode: ActivityMetode;
}

export interface Activity {
  id: number;
  date: string;
  worker: string;
  vehicle: string | null;
  price: number;
  method: ActivityMetode;
  created_at: string;
  client_id?: string | null;
}

export interface BulkActivityInput extends ActivityInput {
  client_id: string;
}

export class ActivityRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ActivityRequestError";
    this.status = status;
  }
}

export const fetchActivity = async (): Promise<Activity[]> => {
  const res = await fetch(`${honoUrl}/api/activity`);
  return await res.json();
};

export const todayActivitiesQueryKey = ["activities", "today"] as const;

export const fetchTodayActivities = async (
  signal?: AbortSignal,
): Promise<Activity[]> => {
  const response = await fetch(`${honoUrl}/api/activity/today`, {
    credentials: "include",
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Akses ditolak. Pastikan kamu sudah login sebagai admin.",
      );
    }

    throw new Error(`Gagal memuat aktivitas hari ini (${response.status}).`);
  }

  const body = (await response.json()) as { data: Activity[] };
  return body.data;
};

const throwActivityError = async (
  response: Response,
  fallback: string,
): Promise<never> => {
  const body = (await response.json().catch(() => null)) as {
    error?: string;
  } | null;

  if (response.status === 401) {
    throw new ActivityRequestError(
      "Akses ditolak. Pastikan kamu sudah login sebagai admin.",
      401,
    );
  }

  throw new ActivityRequestError(
    body?.error ?? `${fallback} (${response.status}).`,
    response.status,
  );
};

export const createActivitiesBulk = async (
  rows: ReadonlyArray<BulkActivityInput>,
): Promise<Activity[]> => {
  const response = await fetch(`${honoUrl}/api/activity/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ rows }),
  });

  if (!response.ok) {
    await throwActivityError(response, "Gagal menyinkronkan transaksi");
  }

  const body = (await response.json()) as { data: Activity[] };
  return body.data;
};

export type ActivityUpdateInput = Partial<ActivityInput>;

export const updateActivity = async (
  id: number,
  input: ActivityUpdateInput,
): Promise<Activity> => {
  const response = await fetch(`${honoUrl}/api/activity/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    await throwActivityError(response, "Gagal memperbarui transaksi");
  }

  return (await response.json()) as Activity;
};

export interface DeletedActivity {
  message: string;
  deletedId: number;
}

export const deleteActivity = async (id: number): Promise<DeletedActivity> => {
  const response = await fetch(`${honoUrl}/api/activity/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    await throwActivityError(response, "Gagal menghapus transaksi");
  }

  return (await response.json()) as DeletedActivity;
};
