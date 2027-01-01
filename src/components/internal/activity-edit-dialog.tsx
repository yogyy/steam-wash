import { X } from "lucide-react";
import { ActivityForm } from "@/components/internal/activity-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsDesktop } from "@/hooks/use-is-desktop";
import type { Activity } from "@/lib/fetch";

const editDescription =
  "Perbarui detail cucian. Perubahan langsung memperbarui rekap hari ini.";

interface ActivityEditDialogProps {
  activity: Activity | null;
  onOpenChange: (open: boolean) => void;
}

export function ActivityEditDialog({
  activity,
  onOpenChange,
}: ActivityEditDialogProps) {
  const isDesktop = useIsDesktop();
  const open = activity !== null;

  return isDesktop ? (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 border-b border-border px-6 pt-5 pr-14 pb-4">
          <DialogTitle>Ubah aktivitas</DialogTitle>
          <DialogDescription className="leading-6">
            {editDescription}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {activity && (
            <ActivityForm
              key={activity.id}
              activity={activity}
              onSaved={() => onOpenChange(false)}
              onOpenSettings={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  ) : (
    <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="down">
      <DrawerContent showSwipeHandle className="max-h-[92dvh]">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 pt-1 pb-4">
          <div className="min-w-0">
            <DrawerTitle>Ubah aktivitas</DrawerTitle>
            <DrawerDescription className="mt-1 leading-6">
              {editDescription}
            </DrawerDescription>
          </div>
          <DrawerClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-muted-foreground hover:text-foreground"
              />
            }
          >
            <X aria-hidden="true" />
            <span className="sr-only">Tutup</span>
          </DrawerClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          {activity && (
            <ActivityForm
              key={activity.id}
              activity={activity}
              onSaved={() => onOpenChange(false)}
              onOpenSettings={() => onOpenChange(false)}
            />
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
