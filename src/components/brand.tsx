import { cn } from "@/lib/utils";

type BrandMarkProps = {
  href?: string;
  className?: string;
  label?: string;
};

export function BrandMark({
  href = "#top",
  className = "",
  label = "Binar-Binar, beranda",
}: BrandMarkProps) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 text-foreground no-underline",
        className,
      )}
      aria-label={label}
    >
      <img
        src="/logo.svg"
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0"
        aria-hidden="true"
      />
      <span className="brand-name font-display text-xl font-bold tracking-[-0.07em]">
        binar<span className="px-px text-primary">·</span>binar
      </span>
    </a>
  );
}
