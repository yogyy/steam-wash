import NumberFlow from "@number-flow/react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUpRight,
  CarFront,
  Droplets,
  Star,
} from "lucide-react";
import { fetchTotalCustomer } from "@/lib/fetch";
import { phoneNumber } from "@/lib/utils";

export function HeroSection() {
  const { data } = useQuery({
    queryKey: ["total-customer"],
    queryFn: fetchTotalCustomer,
  });

  return (
    <section
      id="top"
      className="hero-section relative overflow-hidden bg-foreground text-background"
    >
      <div className="hero-layout mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 lg:min-h-[42rem] lg:grid-cols-[0.92fr_1.08fr] lg:gap-24 lg:px-8 lg:py-16">
        <div className="hero-copy relative z-10 max-w-xl min-w-0">
          <p className="mb-5 inline-flex items-center gap-2.5 text-xs font-bold text-background/75">
            <span
              className="size-2 rounded-full bg-accent ring-4 ring-accent/15"
              aria-hidden="true"
            />
            Buka setiap hari, 08.00–18.00
          </p>
          <h1 className="m-0 font-display text-[clamp(2.8rem,11.5vw,4.4rem)] leading-[0.98] font-semibold tracking-[-0.085em] lg:text-[clamp(3.25rem,5.6vw,5.5rem)]">
            <span className="skin-copy skin-copy-classic block">
              <span className="hero-line block whitespace-nowrap">
                Yang bersih
              </span>
              <span className="hero-line block whitespace-nowrap">
                terasa <span className="text-accent">beda.</span>
              </span>
            </span>
            <span className="skin-copy skin-copy-lab hidden">
              <span className="hero-line block whitespace-normal sm:whitespace-nowrap">
                Formula bersih.
              </span>
              <span className="hero-line block whitespace-normal sm:whitespace-nowrap">
                hasil kelihatan.
              </span>
            </span>
          </h1>
          <p className="mt-5 max-w-[29rem] text-sm leading-7 text-background/75 sm:text-base">
            Cuci steam motor dan mobil yang teliti, harganya jelas, dan nggak
            bikin nunggu lama. Mampir kapan saja di Sukamantri, Pasar Kemis,
            Tangerang.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-accent px-5 text-sm font-extrabold text-accent-foreground no-underline transition-transform hover:-translate-y-0.5 hover:bg-accent/90"
              href={`https://wa.me/${phoneNumber}`}
              target="_blank"
              rel="noreferrer"
            >
              Pesan lewat WhatsApp
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a
              className="inline-flex items-center gap-2 text-sm font-bold text-background no-underline hover:text-accent"
              href="#layanan"
            >
              Kenali layanan <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <div
            className="mt-8 flex items-center gap-4 text-xs text-background/70"
            aria-label="Peringkat dan jumlah pelanggan"
          >
            <div className="flex items-center gap-1 text-accent">
              <Star size={16} fill="currentColor" aria-hidden="true" />
              <strong className="text-sm text-background">4,9</strong>
              <span>/ 5</span>
            </div>
            <span className="h-5 w-px bg-background/25" aria-hidden="true" />
            <p className="m-0">
              <strong className="font-display text-base text-background">
                <NumberFlow value={data?.total || 2121} />+
              </strong>{" "}
              kendaraan dirawat
            </p>
          </div>
        </div>

        <div
          className="wash-illustration relative min-h-[23rem] overflow-hidden rounded-2xl border border-background/20 bg-primary/30 sm:min-h-[27rem] lg:min-h-[31rem]"
          aria-label="Ilustrasi area cuci kendaraan Binar-Binar"
          role="img"
        >
          <div className="wash-illustration-top absolute inset-x-5 top-5 z-10 flex justify-between text-[0.6rem] font-extrabold tracking-[0.13em] text-background/70">
            <span>
              <span className="skin-copy-classic">AREA CUCI</span>
              <span className="skin-copy-lab hidden">MIX / CYCLE 01</span>
            </span>
            <span className="illustration-live inline-flex items-center gap-2 text-background">
              <span
                className="size-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              SIAP MENERIMA
            </span>
          </div>
          <div className="formula-tag absolute top-24 left-6 z-10 hidden -rotate-3 items-center gap-2 border border-accent/40 bg-foreground/80 px-2 py-1 text-accent">
            <strong className="font-display text-lg">H₂O</strong>
            <span className="text-[0.45rem] leading-tight font-extrabold">
              STEAM
              <br />
              ACTIVE
            </span>
          </div>
          <div className="steam-cloud steam-cloud-one" aria-hidden="true" />
          <div className="steam-cloud steam-cloud-two" aria-hidden="true" />
          <div className="spray-lines" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="vehicle-mark absolute inset-x-[8%] bottom-[22%] z-[1] grid h-48 place-items-center text-secondary">
            <CarFront
              className="h-full w-3/4 max-w-sm drop-shadow-xl"
              aria-hidden="true"
              strokeWidth={1.15}
            />
          </div>
          <div className="wash-floor" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="illustration-caption absolute inset-x-3 bottom-3 z-10 flex items-center gap-3 rounded-xl border border-background/15 bg-foreground/90 p-3 sm:inset-x-5 sm:bottom-5 sm:p-4">
            <div className="caption-icon grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-secondary">
              <Droplets size={19} aria-hidden="true" />
            </div>
            <div>
              <strong className="block text-xs">Steam yang tepat.</strong>
              <span className="mt-1 block text-[0.68rem] text-background/70">
                Bersih menyeluruh, tetap aman.
              </span>
            </div>
            <span className="caption-number ml-auto font-display text-[0.65rem] font-bold text-background/60">
              BB / 01
            </span>
          </div>
          <div className="rating-stamp absolute top-20 right-5 z-10 grid size-[5.3rem] rotate-[8deg] content-center justify-items-center rounded-full border border-accent/60 bg-accent text-accent-foreground">
            <strong className="font-display text-2xl leading-none tracking-[-0.08em]">
              4.9
            </strong>
            <span className="mt-1 flex items-center gap-0.5 text-[0.48rem] font-extrabold">
              <Star size={12} fill="currentColor" aria-hidden="true" /> pilihan
              warga
            </span>
          </div>
        </div>
      </div>
      <div className="hero-bottomline mx-auto flex max-w-7xl justify-between px-5 pb-4 text-[0.58rem] font-extrabold tracking-[0.11em] text-background/55 lg:px-8">
        <span>BB AUTO CARE / SUKAMANTRI</span>
        <span>H₂O + STEAM / HASIL BERSIH</span>
      </div>
    </section>
  );
}
