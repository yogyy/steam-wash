import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Activity } from "@/lib/fetch";

interface ActivityRowActionsProps {
  row: Activity;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

export function ActivityRowActions({
  row,
  onEdit,
  onDelete,
}: ActivityRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="-my-1.5 -mr-1 size-9 shrink-0 text-muted-foreground hover:text-foreground sm:my-0 sm:mr-0 sm:size-8"
            aria-label={`Aksi untuk ${row.worker}`}
          />
        }
      >
        <EllipsisVertical aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4} className="w-36">
        <DropdownMenuItem onClick={() => onEdit(row)}>
          <Pencil aria-hidden="true" />
          Ubah
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(row)}>
          <Trash2 aria-hidden="true" />
          Hapus
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
