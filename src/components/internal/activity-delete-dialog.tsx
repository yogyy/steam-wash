import { AlertCircle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Activity } from "@/lib/fetch";
import { formatRupiah } from "@/lib/format";

interface ActivityDeleteDialogProps {
  activity: Activity | null;
  errorMessage: string | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ActivityDeleteDialog({
  activity,
  errorMessage,
  isPending,
  onClose,
  onConfirm,
}: ActivityDeleteDialogProps) {
  return (
    <Dialog
      open={activity !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent showCloseButton={!isPending} className="gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hapus aktivitas?</DialogTitle>
          <DialogDescription className="leading-6">
            {activity
              ? `Catatan ${activity.worker} · ${formatRupiah(activity.price)} akan dihapus dan tidak bisa dikembalikan.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{errorMessage}</p>
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Menghapus…
              </>
            ) : (
              <>
                <Trash2 aria-hidden="true" />
                Hapus
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
