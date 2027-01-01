import { Link, useMatchRoute } from "@tanstack/react-router";
import { ClipboardList, Settings } from "lucide-react";
import { BrandMark } from "@/components/brand";
import { LogoutButton } from "@/components/internal/logout-button";
import { cn } from "cn";

const navItems = [
  {
    to: "/internal/activity",
    label: "Aktivitas",
    icon: ClipboardList,
  },
  {
    to: "/internal/settings",
    label: "Pengaturan",
    icon: Settings,
  },
] as const;

interface InternalNavTabsProps {
  isSettingsActive: boolean;
  ariaLabel: string;
  className?: string;
}

function InternalNavTabs({
  isSettingsActive,
  ariaLabel,
  className,
}: InternalNavTabsProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "relative grid grid-cols-2 rounded-lg border border-border/70 bg-muted/70 p-1 select-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-background shadow-xs ring-1 ring-border/50 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          isSettingsActive ? "translate-x-full" : "translate-x-0",
        )}
      />
      {navItems.map(({ to, label, icon: Icon }) => {
        const isActive =
          to === "/internal/settings" ? isSettingsActive : !isSettingsActive;

        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative z-10 inline-flex h-8 touch-manipulation items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold whitespace-nowrap no-underline select-none",
              "transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isActive
                ? "text-foreground"
                : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
            )}
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

interface InternalNavbarProps {
  onLogoutError?: (message: string | null) => void;
}

export function InternalNavbar({ onLogoutError }: InternalNavbarProps) {
  const matchRoute = useMatchRoute();
  const isSettingsActive = Boolean(
    matchRoute({ to: "/internal/settings", fuzzy: true }),
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between gap-3 px-5">
        <BrandMark href="/" label="Binar-Binar, beranda" className="shrink-0" />

        <InternalNavTabs
          isSettingsActive={isSettingsActive}
          ariaLabel="Navigasi internal"
          className="hidden sm:grid"
        />

        <div className="flex shrink-0 items-center gap-2">
          <LogoutButton onError={onLogoutError} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-5 pb-3 sm:hidden">
        <InternalNavTabs
          isSettingsActive={isSettingsActive}
          ariaLabel="Navigasi internal seluler"
          className="w-full"
        />
      </div>
    </header>
  );
}
