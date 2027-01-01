import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { invalidateAdminUser } from "@/lib/auth-guard";

interface LogoutButtonProps {
  onError?: (message: string | null) => void;
}

export function LogoutButton({ onError }: LogoutButtonProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    onError?.(null);

    try {
      const result = await authClient.signOut();
      if (result.error) {
        onError?.(
          result.error.message ??
            "Gagal keluar. Periksa koneksi lalu coba lagi.",
        );
        setIsLoggingOut(false);
        return;
      }

      invalidateAdminUser();
      queryClient.clear();
      await navigate({ to: "/internal/login", replace: true });
    } catch {
      onError?.(
        "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.",
      );
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isLoggingOut}
      onClick={() => void handleLogout()}
      className="touch-manipulation transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
    >
      {isLoggingOut ? (
        <>
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          Keluar…
        </>
      ) : (
        <>
          <LogOut size={14} aria-hidden="true" />
          Keluar
        </>
      )}
    </Button>
  );
}
