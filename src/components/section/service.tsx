import { ArrowUpRight, Bike, CarFront, Check } from "lucide-react";
import { cn } from "cn";
import { phoneNumber } from "@/lib/utils";

const services = [
  {
    name: "Motor",
    icon: Bike,
    description:
      "Dari motor harian sampai motor besar. Kami bersihkan bagian yang sering luput.",
    details: ["Bodi dan sela-sela", "Area mesin", "Velg, ban, dan semir"],
    price: "13.000",
  },
  {
    name: "Mobil",
    icon: CarFront,
    description: "Bersihkan eksterior dan kabin supaya nyaman dipakai lagi.",
    details: ["Bodi dan kaca", "Vakum interior", "Kompartemen mesin dan ban"],
    price: "40.000",
  },
];

export function ServiceSection() {
  return (
    <section
      id="layanan"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8 lg:py-28"
    >
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-3 text-xs font-extrabold tracking-[0.11em] text-primary uppercase">
            Perawatan kendaraan
          </p>
          <h2 className="m-0 max-w-xl font-display text-4xl leading-none font-semibold tracking-[-0.07em] sm:text-5xl lg:text-6xl">
            Cuci bersih.
            <br className="sm:hidden" /> Pulang lebih ringan.
          </h2>
        </div>
        <p className="mb-1 max-w-sm text-sm leading-7 text-muted-foreground">
          Pilih kendaraanmu. Setiap layanan dikerjakan dengan perhatian yang
          sama—dari bodi sampai detail kecil.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {services.map(
          ({ name, icon: Icon, description, details, price }, index) => (
            <article
              className={cn(
                "service-panel relative flex min-h-96 flex-col overflow-hidden rounded-xl border border-border bg-card p-6 text-card-foreground sm:p-8",
                index === 1 &&
                  "service-panel-alt border-primary bg-primary text-primary-foreground",
              )}
              key={name}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-xl bg-secondary text-primary",
                    index === 1 && "bg-primary-foreground text-primary",
                  )}
                >
                  <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "text-[0.6rem] font-extrabold tracking-[0.1em] text-muted-foreground",
                    index === 1 && "text-primary-foreground/70",
                  )}
                >
                  CUCI STEAM
                </span>
              </div>
              <h3 className="mt-6 mb-1 font-display text-3xl font-semibold tracking-[-0.06em]">
                {name}
              </h3>
              <p
                className={cn(
                  "max-w-md text-sm leading-6 text-muted-foreground",
                  index === 1 && "text-primary-foreground/80",
                )}
              >
                {description}
              </p>
              <ul className="mt-5 mb-6 flex flex-wrap gap-x-5 gap-y-3 p-0">
                {details.map((detail) => (
                  <li
                    className={cn(
                      "flex items-center gap-1.5 text-xs font-bold text-foreground/80",
                      index === 1 && "text-primary-foreground/90",
                    )}
                    key={detail}
                  >
                    <Check
                      size={15}
                      className={
                        index === 1 ? "text-primary-foreground" : "text-primary"
                      }
                      aria-hidden="true"
                    />
                    {detail}
                  </li>
                ))}
              </ul>
              <div
                className={cn(
                  "mt-auto flex items-center justify-between border-t border-border pt-4",
                  index === 1 && "border-primary-foreground/25",
                )}
              >
                <p
                  className={cn(
                    "m-0 text-xs text-muted-foreground",
                    index === 1 && "text-primary-foreground/70",
                  )}
                >
                  Mulai dari{" "}
                  <strong
                    className={cn(
                      "ml-1 font-display text-base text-foreground",
                      index === 1 && "text-primary-foreground",
                    )}
                  >
                    Rp{price}
                  </strong>
                </p>
                <a
                  className={cn(
                    "grid size-10 place-items-center rounded-lg transition-colors",
                    index === 1
                      ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                      : "bg-primary text-primary-foreground hover:bg-primary/90",
                  )}
                  href={`https://wa.me/${phoneNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Pesan cuci steam ${name}`}
                >
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </div>
            </article>
          ),
        )}
      </div>
    </section>
  );
}
