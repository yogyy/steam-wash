import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface WorkerOption {
  name: string;
  count: number;
}

interface ActivityWorkerFilterProps {
  workers: WorkerOption[];
  value: string | null;
  onChange: (worker: string | null) => void;
}

export function ActivityWorkerFilter({
  workers,
  value,
  onChange,
}: ActivityWorkerFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter aktivitas berdasarkan petugas"
      className="flex flex-wrap items-center gap-1.5"
    >
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Users size={14} aria-hidden="true" />
        Petugas
      </span>
      <Button
        type="button"
        size="xs"
        variant={value === null ? "default" : "outline"}
        aria-pressed={value === null}
        onClick={() => onChange(null)}
      >
        Semua
      </Button>
      {workers.map((worker) => (
        <Button
          key={worker.name}
          type="button"
          size="xs"
          variant={value === worker.name ? "default" : "outline"}
          aria-pressed={value === worker.name}
          onClick={() => onChange(worker.name)}
        >
          {worker.name}
          <span className="text-[11px] font-normal tabular-nums opacity-70">
            {worker.count}
          </span>
        </Button>
      ))}
    </div>
  );
}
