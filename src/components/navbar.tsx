import { BrandMark } from "@/components/brand";

const links = [
  { label: "Layanan", href: "#layanan" },
  { label: "Keunggulan", href: "#keuntungan" },
  { label: "Harga", href: "#harga" },
  { label: "Lokasi", href: "#kontak" },
];

export function Navbar() {
  return (
    <header className="site-header sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-5 px-5 lg:px-8">
        <BrandMark />
        <nav
          aria-label="Navigasi utama"
          className="ml-auto hidden items-center gap-8 md:flex"
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-bold text-foreground no-underline transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a
          href="#harga"
          className="hidden min-h-10 items-center rounded-lg bg-foreground px-4 text-xs font-extrabold text-background no-underline sm:inline-flex"
        >
          Lihat harga
        </a>
      </div>
      <nav
        aria-label="Navigasi seluler"
        className="flex justify-around gap-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="shrink-0 text-xs font-extrabold text-muted-foreground no-underline"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
