import { ArrowUpRight, Clock3, MapPin, Phone } from "lucide-react";
import { phoneNumber } from "@/lib/utils";

export function ContactSection() {
  return (
    <section
      id="kontak"
      className="contact-section relative overflow-hidden bg-primary text-primary-foreground"
    >
      <div className="contact-layout relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:gap-40 lg:px-8 lg:py-28">
        <div>
          <p className="mb-3 text-xs font-extrabold tracking-[0.11em] text-primary-foreground/75 uppercase">
            Ada di Sukamantri
          </p>
          <h2 className="m-0 font-display text-5xl leading-[0.98] font-semibold tracking-[-0.08em] sm:text-6xl">
            Mampir saja.
            <br />
            Kami siap.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/80">
            Datang langsung atau kabari kami sebelum berangkat. Kendaraan
            bersih, perjalanan nyaman.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a
              className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-background px-5 text-sm font-extrabold text-foreground no-underline transition-colors hover:bg-background/90"
              href={`https://wa.me/${phoneNumber}`}
              target="_blank"
              rel="noreferrer"
            >
              Chat WhatsApp <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a
              className="inline-flex items-center gap-2 text-sm font-bold text-primary-foreground no-underline"
              href="tel:+6285156617556"
            >
              <Phone size={16} aria-hidden="true" /> 0851-5661-7556
            </a>
          </div>
        </div>
        <div className="contact-details border-y border-primary-foreground/25">
          <a
            className="contact-detail flex items-start gap-4 border-b border-primary-foreground/25 py-5 text-primary-foreground no-underline"
            href="https://maps.app.goo.gl/wyWh3ihEaa3YEQfz9"
            target="_blank"
            rel="noreferrer"
          >
            <MapPin
              size={20}
              className="mt-0.5 shrink-0 text-primary-foreground"
              aria-hidden="true"
            />
            <span className="flex-1">
              <small className="mb-1 block text-xs text-primary-foreground/70">
                Alamat
              </small>
              <strong className="block text-sm leading-6">
                Sukamantri, Pasar Kemis
                <br />
                Kabupaten Tangerang, Banten 15560
              </strong>
            </span>
            <ArrowUpRight
              size={17}
              className="text-primary-foreground/80"
              aria-hidden="true"
            />
          </a>
          <div className="contact-detail flex items-start gap-4 py-5 text-primary-foreground">
            <Clock3
              size={20}
              className="mt-0.5 shrink-0 text-primary-foreground"
              aria-hidden="true"
            />
            <span>
              <small className="mb-1 block text-xs text-primary-foreground/70">
                Jam buka
              </small>
              <strong className="block text-sm leading-6">
                Setiap hari
                <br />
                08.00–18.00
              </strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
