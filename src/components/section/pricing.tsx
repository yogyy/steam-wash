import { ArrowUpRight, Bike, CarFront, Check } from "lucide-react";
import { phoneNumber } from "@/lib/utils";

const rates = [
  {
    name: "Steam motor",
    note: "Motor listrik, kecil, hingga besar",
    icon: Bike,
    price: "Rp13.000–20.000",
    includes: [
      "Cuci eksterior menyeluruh",
      "Pembersihan mesin",
      "Velg dan semir ban",
    ],
    href: `https://wa.me/${phoneNumber}?text=${encodeURIComponent("Halo Binar-Binar, saya mau pesan cuci steam motor.")}`,
  },
  {
    name: "Steam mobil",
    note: "Mobil keluarga dan SUV",
    icon: CarFront,
    price: "Mulai Rp40.000",
    includes: [
      "Cuci eksterior dan kaca",
      "Vakum interior",
      "Dashboard dan kompartemen mesin",
    ],
    href: `https://wa.me/${phoneNumber}?text=${encodeURIComponent("Halo Binar-Binar, saya mau pesan cuci steam mobil.")}`,
  },
];

export function PricingSection() {
  return (
    <section
      id="harga"
      className="pricing-section relative mx-auto max-w-7xl scroll-mt-24 overflow-x-clip px-5 py-20 lg:px-8 lg:py-28"
    >
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-xs font-extrabold tracking-[0.11em] text-primary uppercase">
            Tanpa tebak-tebakan
          </p>
          <h2 className="m-0 font-display text-4xl font-semibold tracking-[-0.07em] sm:text-5xl lg:text-6xl">
            Harga yang jelas.
          </h2>
        </div>
        <p className="mb-1 max-w-xs text-sm leading-7 text-muted-foreground">
          Harga menyesuaikan jenis kendaraan. Tanyakan dulu lewat WhatsApp kalau
          perlu memastikan.
        </p>
      </div>
      <div className="rate-board overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        {rates.map(({ name, note, icon: Icon, price, includes, href }) => (
          <article
            className="rate-row grid gap-5 border-b border-border p-5 last:border-b-0 md:grid-cols-[1fr_1.1fr_auto] md:items-center md:gap-7 md:px-7 md:py-6"
            key={name}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <Icon size={23} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <h3 className="m-0 font-display text-lg font-semibold tracking-[-0.04em]">
                  {name}
                </h3>
                <p className="mt-1 mb-0 text-xs text-muted-foreground">
                  {note}
                </p>
              </div>
            </div>
            <ul className="m-0 grid gap-2 p-0">
              {includes.map((item) => (
                <li
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                  key={item}
                >
                  <Check
                    size={14}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <div className="rate-action flex items-center justify-between border-t border-border pt-3 md:grid md:justify-items-end md:gap-2 md:border-0 md:pt-0">
              <strong className="font-display text-base tracking-[-0.04em] text-foreground">
                {price}
              </strong>
              <a
                className="inline-flex items-center gap-1 text-xs font-extrabold text-primary no-underline hover:text-foreground"
                href={href}
                target="_blank"
                rel="noreferrer"
              >
                Pesan <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
        <p className="m-0 bg-muted px-5 py-3 text-[0.68rem] text-muted-foreground md:px-7">
          Semua harga dalam Rupiah. Hubungi kami untuk detail tipe kendaraan.
        </p>
      </div>
    </section>
  );
}
