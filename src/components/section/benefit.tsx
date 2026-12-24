import { Clock3, Leaf, ShieldCheck, Sparkles } from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Aman untuk cat",
    description:
      "Tekanan steam disesuaikan agar kotoran terangkat tanpa mengganggu lapisan kendaraan.",
  },
  {
    icon: Sparkles,
    title: "Sela-sela ikut bersih",
    description:
      "Semprotan air bertekanan membantu menjangkau sudut dan bagian yang sulit dibersihkan dengan bilasan biasa.",
  },
  {
    icon: Clock3,
    title: "Nggak lama menunggu",
    description:
      "Alur kerja ringkas supaya kendaraanmu cepat kembali siap dipakai.",
  },
  {
    icon: Leaf,
    title: "Lebih hemat air",
    description:
      "Steam menggunakan air lebih efisien untuk perawatan kendaraan sehari-hari.",
  },
];

export function BenefitSection() {
  return (
    <section
      id="keuntungan"
      className="benefit-section scroll-mt-24 bg-secondary"
    >
      <div className="benefit-layout mx-auto grid max-w-7xl gap-8 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-32 lg:px-8 lg:py-28">
        <div>
          <p className="mb-3 text-xs font-extrabold tracking-[0.11em] text-primary uppercase">
            Bukan cuma terlihat bersih
          </p>
          <h2 className="m-0 font-display text-5xl leading-none font-semibold tracking-[-0.075em] sm:text-6xl">
            Detail kecil
            <br />
            bikin <span className="text-primary">beda.</span>
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
            Perawatan yang baik terasa saat perjalanan dimulai lagi. Itu yang
            kami jaga di setiap cucian.
          </p>
        </div>
        <div className="benefit-list border-y border-border">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article
              className="grid grid-cols-[2.75rem_1fr] gap-4 border-b border-border py-5 last:border-b-0"
              key={title}
            >
              <span className="grid size-10 place-items-center rounded-xl bg-background text-primary">
                <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <h3 className="m-0 font-display text-base font-semibold tracking-[-0.035em]">
                  {title}
                </h3>
                <p className="mt-1 mb-0 max-w-lg text-xs leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
