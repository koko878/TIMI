import Link from "next/link";
import { BandeauReassurance } from "@/components/timi/BandeauReassurance";
import { Fleche } from "@/components/timi/Fleche";
import { Logo } from "@/components/timi/Logo";
import { MARQUE } from "@/lib/marque";

/** Accueil : choix de l'univers (maquette design/maquettes/Main.dc.html). */
export default function Accueil() {
  return (
    <div className="flex min-h-dvh flex-col gap-4 bg-papier p-3 text-encre sm:gap-5 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2 py-1 sm:px-5">
        <Logo />
        <p className="order-3 w-full text-lg font-semibold sm:order-none sm:w-auto sm:text-[22px]">
          Pour qui on imprime aujourd&apos;hui ?
        </p>
        <span className="font-mono text-xs text-encre-douce sm:text-[13px]">{MARQUE.signature} · imprimé en 3D au Maroc</span>
      </header>

      <main className="flex flex-1 flex-col gap-4 sm:gap-5 lg:flex-row">
        <h1 className="masque">Choisis ton univers</h1>

        {/* Univers 01 : Enfants */}
        <Link
          href="/enfants/"
          data-univers="enfants"
          className="group relative flex min-h-[560px] flex-1 flex-col justify-between overflow-hidden rounded-[32px] bg-soleil p-6 text-encre sm:rounded-geant sm:p-12 lg:min-h-[760px]"
        >
          <span className="relative z-10 self-start rounded-full bg-encre px-4 py-2 font-mono text-[13px] font-bold text-soleil">
            UNIVERS 01
          </span>

          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[22%] sm:top-[170px]">
            <div className="flex justify-center gap-1.5 text-[clamp(120px,30vw,250px)] leading-none font-extrabold tracking-[-0.04em]">
              <span className="text-rose [text-shadow:0_0.065em_0_var(--color-rose-ombre)]">L</span>
              <span className="text-bleu [text-shadow:0_0.065em_0_var(--color-bleu-ombre)]">I</span>
              <span className="text-white [text-shadow:0_0.065em_0_var(--color-soleil-ombre)]">N</span>
              <span className="text-vert [text-shadow:0_0.065em_0_var(--color-vert-ombre)]">A</span>
            </div>
            <div className="couches absolute inset-x-0 top-0 h-full opacity-50 mix-blend-multiply" />
          </div>
          <svg
            aria-hidden="true"
            className="absolute top-[88px] right-6 size-14 sm:top-[120px] sm:right-16 sm:size-20"
            viewBox="0 0 70 70"
          >
            <path
              d="M35 4l8 22 23 1-18 14 6 23-19-13-19 13 6-23L4 27l23-1z"
              fill="#FF5DA2"
              stroke="#141414"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <span
            aria-hidden="true"
            className="absolute top-[46%] left-8 hidden size-[60px] rounded-full border-3 border-encre bg-bleu sm:top-[440px] sm:left-[60px] sm:block"
          />
          <span
            aria-hidden="true"
            className="absolute top-[47%] right-[110px] hidden h-[38px] w-20 -rotate-[14deg] rounded-[20px] border-3 border-encre bg-vert sm:top-[450px] sm:block"
          />

          <div className="relative z-10 flex flex-col gap-4 sm:gap-[18px]">
            <h2 className="text-[56px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[80px] sm:tracking-[-3px]">
              Enfants
            </h2>
            <p className="max-w-[420px] text-lg leading-[1.45] sm:text-xl">
              Jouets, déco de chambre, prénoms lumineux et créations faites à partir de leurs dessins.
            </p>
            <span className="inline-flex items-center gap-3 self-start rounded-full bg-encre px-6 py-4 text-[17px] font-semibold text-white sm:px-7 sm:py-[18px] sm:text-lg">
              Entrer dans l&apos;univers
              <Fleche className="size-5 text-soleil motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        {/* Univers 02 : Auto & Moto */}
        <Link
          href="/auto-moto/"
          data-univers="auto-moto"
          className="group grille relative flex min-h-[560px] flex-1 flex-col justify-between overflow-hidden rounded-[32px] bg-nuit p-6 text-craie [--grille-trait:rgb(198_255_61/0.09)] sm:rounded-geant sm:p-12 lg:min-h-[760px]"
        >
          <span className="relative z-10 self-start rounded-full bg-neon px-4 py-2 font-mono text-[13px] font-bold text-nuit">
            UNIVERS 02
          </span>

          <svg
            aria-hidden="true"
            className="absolute top-[76px] left-1/2 h-auto w-[min(500px,86%)] -translate-x-1/2 sm:top-[130px]"
            viewBox="0 0 460 330"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <g stroke="#C6FF3D" strokeWidth="2.5">
              <path d="M150 60 L310 60 L340 80 L340 230 L310 250 L150 250 L120 230 L120 80 Z" />
              <path d="M150 60 L150 250 M310 60 L310 250" />
              <path d="M140 90 L320 90 M140 220 L320 220" />
              <circle cx="230" cy="290" r="26" />
              <circle cx="230" cy="290" r="12" />
              <path d="M205 250 L205 275 M255 250 L255 275" />
            </g>
            <g stroke="#6B737B" strokeWidth="1.2" strokeDasharray="4 5">
              <path d="M80 60 L80 250 M70 60 L95 60 M70 250 L95 250" />
              <path d="M150 30 L310 30 M150 22 L150 40 M310 22 L310 40" />
              <path d="M270 290 L380 290" />
            </g>
            <g fill="#9AA3AB" stroke="none" fontFamily="Space Mono, monospace" fontSize="13">
              <text x="20" y="160">164.0</text>
              <text x="205" y="20">78.5</text>
              <text x="388" y="295">Ø 22 mm</text>
            </g>
          </svg>

          <div className="relative z-10 flex flex-col gap-4 sm:gap-[18px]">
            <h2 className="text-[56px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[80px] sm:tracking-[-3px]">
              Auto &amp; Moto
            </h2>
            <p className="max-w-[440px] text-lg leading-[1.45] text-acier-clair sm:text-xl">
              Accessoires, pièces introuvables et pièces conçues sur-mesure pour ton véhicule.
            </p>
            <span className="inline-flex items-center gap-3 self-start rounded-full bg-neon px-6 py-4 text-[17px] font-semibold text-nuit sm:px-7 sm:py-[18px] sm:text-lg">
              Entrer dans l&apos;univers
              <Fleche className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      </main>

      <footer className="px-2 pt-1.5 pb-1">
        {/* « Comment ça marche » : lien ajouté avec la page du lot 1. */}
        <BandeauReassurance
          elements={["Paiement à la livraison", "Livraison partout au Maroc", "Aperçu 3D avant impression"]}
        />
      </footer>
    </div>
  );
}
