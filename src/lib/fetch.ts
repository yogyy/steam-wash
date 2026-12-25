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

export const createActivity = async (
  input: ActivityInput,
): Promise<Activity> => {
  const response = await fetch(`${honoUrl}/api/activity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;

    if (response.status === 401) {
      throw new Error(
        "Akses ditolak. Pastikan kamu sudah login sebagai admin.",
      );
    }

    throw new Error(
      body?.error ?? `Gagal menyimpan transaksi (${response.status}).`,
    );
  }

  return (await response.json()) as Activity;
};
