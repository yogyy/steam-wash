import { useState } from "react";
import { Plus, X } from "lucide-react";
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

const formDescription =
  "Isi detail cucian. Tanggal dan metode pembayaran tetap tersimpan untuk input berikutnya.";

export function ActivityFormDialog() {
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();

  return (
    <>
      <Button
        type="button"
        size="lg"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="h-10 shrink-0 touch-manipulation px-4 font-semibold shadow-sm active:scale-[0.97] max-sm:fixed max-sm:right-[calc(1rem+env(safe-area-inset-right,0px))] max-sm:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] max-sm:z-40 max-sm:h-11 max-sm:rounded-full max-sm:px-5 max-sm:shadow-lg max-sm:ring-1 max-sm:ring-black/5 max-sm:dark:ring-white/10"
      >
        <Plus size={16} aria-hidden="true" />
        Catat aktivitas
      </Button>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
            <DialogHeader className="shrink-0 border-b border-border px-6 pt-5 pr-14 pb-4">
              <DialogTitle>Catat aktivitas</DialogTitle>
              <DialogDescription className="leading-6">
                {formDescription}
              </DialogDescription>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
              <ActivityForm onOpenSettings={() => setOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={setOpen} swipeDirection="down">
          <DrawerContent showSwipeHandle className="max-h-[92dvh]">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 pt-1 pb-4">
              <div className="min-w-0">
                <DrawerTitle>Catat aktivitas</DrawerTitle>
                <DrawerDescription className="mt-1 leading-6">
                  {formDescription}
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
              <ActivityForm onOpenSettings={() => setOpen(false)} />
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}
